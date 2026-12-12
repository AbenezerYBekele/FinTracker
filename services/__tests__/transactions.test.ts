import * as client from "../apiClient";
import { fetchSummary, fetchTransactions, normalizeSummary } from "../transactions";

jest.mock("../apiClient", () => ({ ...jest.requireActual("../apiClient"), apiRequest: jest.fn() }));

const apiRequest = jest.mocked(client.apiRequest);

describe("normalizeSummary", () => {
    it("accepts either `expense` or `expenses` from the API", () => {
        expect(normalizeSummary({ balance: "50", income: "100", expense: "-50" })).toEqual({
            balance: 50,
            income: 100,
            expenses: 50,
        });
        expect(normalizeSummary({ balance: 0, income: 0, expenses: 20 }).expenses).toBe(20);
    });

    it("falls back to zeros instead of NaN", () => {
        expect(normalizeSummary(null)).toEqual({ balance: 0, income: 0, expenses: 0 });
    });
});

describe("transaction endpoints", () => {
    it("encodes the user id in the path", async () => {
        apiRequest.mockResolvedValue([]);
        await fetchTransactions("user/../1", jest.fn());
        expect(apiRequest.mock.calls[0][0]).toBe("/transactions/user%2F..%2F1");
    });

    it("returns an empty list when the API sends something unexpected", async () => {
        apiRequest.mockResolvedValue({ unexpected: true });
        await expect(fetchTransactions("u1")).resolves.toEqual([]);
    });

    it("treats a 404 (no transactions yet) as an empty list", async () => {
        apiRequest.mockRejectedValue(new client.ApiError("No transactions found for this user", 404));
        await expect(fetchTransactions("u1")).resolves.toEqual([]);
    });

    it("still surfaces other errors", async () => {
        apiRequest.mockRejectedValue(new client.ApiError("Authentication required", 401));
        await expect(fetchTransactions("u1")).rejects.toThrow("Authentication required");
    });

    it("normalises the summary response", async () => {
        apiRequest.mockResolvedValue({ balance: "10.5", income: "20", expense: "-9.5" });
        await expect(fetchSummary("u1")).resolves.toEqual({ balance: 10.5, income: 20, expenses: 9.5 });
    });
});
