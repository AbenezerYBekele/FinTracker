import { apiRequest, ApiError } from "../apiClient";

jest.mock("../../lib/config", () => ({ config: { apiUrl: "https://api.test" } }));

function mockFetchResponse({ ok = true, status = 200, body = "" } = {}) {
    global.fetch = jest.fn().mockResolvedValue({
        ok,
        status,
        text: () => Promise.resolve(typeof body === "string" ? body : JSON.stringify(body)),
    });
}

afterEach(() => {
    delete global.fetch;
});

describe("apiRequest", () => {
    it("sends the Clerk token as a Bearer header and parses JSON", async () => {
        mockFetchResponse({ body: { ok: true } });
        const getToken = jest.fn().mockResolvedValue("token-123");

        await expect(apiRequest("/transactions/u1", { getToken })).resolves.toEqual({ ok: true });

        const [url, options] = global.fetch.mock.calls[0];
        expect(url).toBe("https://api.test/transactions/u1");
        expect(options.headers.Authorization).toBe("Bearer token-123");
        expect(options.body).toBeUndefined();
    });

    it("serialises JSON bodies", async () => {
        mockFetchResponse({ status: 201, body: { id: 1 } });
        await apiRequest("/transactions", { method: "POST", body: { title: "Tea" } });

        const [, options] = global.fetch.mock.calls[0];
        expect(options.method).toBe("POST");
        expect(options.headers["Content-Type"]).toBe("application/json");
        expect(JSON.parse(options.body)).toEqual({ title: "Tea" });
    });

    it("uses absolute URLs as given", async () => {
        mockFetchResponse({ body: {} });
        await apiRequest("https://scan.test/receipts");
        expect(global.fetch.mock.calls[0][0]).toBe("https://scan.test/receipts");
    });

    it("throws ApiError with the server's message on failure", async () => {
        mockFetchResponse({ ok: false, status: 404, body: { message: "Transaction not found" } });

        const error = await apiRequest("/transactions/9", { method: "DELETE" }).catch((err) => err);
        expect(error).toBeInstanceOf(ApiError);
        expect(error.status).toBe(404);
        expect(error.message).toBe("Transaction not found");
    });

    it("throws a friendly error when the network is down", async () => {
        global.fetch = jest.fn().mockRejectedValue(new TypeError("Network request failed"));
        await expect(apiRequest("/transactions/u1")).rejects.toThrow("Could not reach the server");
    });
});
