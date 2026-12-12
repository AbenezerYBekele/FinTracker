import { config } from "../../lib/config";
import * as client from "../apiClient";
import { scanReceipt } from "../receiptScanner";

jest.mock("../../lib/config", () => ({
    config: { apiUrl: "https://api.test", receiptScanUrl: "", geminiApiKey: "" },
}));
jest.mock("../apiClient", () => ({ apiRequest: jest.fn() }));

const apiRequest = jest.mocked(client.apiRequest);

const originalFetch = global.fetch;

afterEach(() => {
    config.receiptScanUrl = "";
    config.geminiApiKey = "";
    global.fetch = originalFetch;
});

describe("scanReceipt", () => {
    it("explains how to configure scanning when nothing is set", async () => {
        await expect(scanReceipt("abc")).rejects.toThrow("not configured");
    });

    it("prefers the backend endpoint so the Gemini key stays on the server", async () => {
        config.receiptScanUrl = "https://api.test/receipts/scan";
        config.geminiApiKey = "dev-key";
        apiRequest.mockResolvedValue({ title: "Shell", amount: 40, type: "expense", category: "transportation" });
        global.fetch = jest.fn();

        const getToken = jest.fn();
        const result = await scanReceipt("abc", { getToken });

        expect(apiRequest).toHaveBeenCalledWith(
            "https://api.test/receipts/scan",
            expect.objectContaining({ method: "POST", body: { image: "abc", mimeType: "image/jpeg" }, getToken })
        );
        expect(global.fetch).not.toHaveBeenCalled();
        expect(result).toEqual({ title: "Shell", amount: 40, type: "expense", category: "transportation" });
    });

    it("calls Gemini with the key in a header (not the URL) and a JSON schema", async () => {
        config.geminiApiKey = "dev-key";
        const fetchMock = jest.fn().mockResolvedValue({
            ok: true,
            json: () =>
                Promise.resolve({
                    candidates: [{ content: { parts: [{ text: '{"title":"Cafe","amount":5,"type":"expense","category":"food"}' }] } }],
                }),
        });
        global.fetch = fetchMock;

        const result = await scanReceipt("abc");

        const [url, options] = fetchMock.mock.calls[0];
        expect(url).not.toContain("dev-key");
        expect(options.headers["x-goog-api-key"]).toBe("dev-key");
        expect(JSON.parse(options.body).generationConfig.responseMimeType).toBe("application/json");
        expect(result).toEqual({ title: "Cafe", amount: 5, type: "expense", category: "food" });
    });

    it("surfaces Gemini HTTP errors", async () => {
        config.geminiApiKey = "dev-key";
        global.fetch = jest.fn().mockResolvedValue({ ok: false, status: 429 });
        await expect(scanReceipt("abc")).rejects.toThrow("429");
    });
});
