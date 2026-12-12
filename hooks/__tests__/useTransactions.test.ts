import { act, renderHook, waitFor } from "@testing-library/react-native";
import * as service from "../../services/transactions";
import type { Transaction } from "../../types/models";
import { useTransactions } from "../useTransactions";

const mockGetToken = jest.fn().mockResolvedValue("token");
jest.mock("@clerk/clerk-expo", () => ({ useAuth: () => ({ getToken: mockGetToken }) }));
jest.mock("../../services/transactions", () => ({
    ...jest.requireActual("../../services/transactions"),
    fetchTransactions: jest.fn(),
    fetchSummary: jest.fn(),
    deleteTransaction: jest.fn(),
}));

const fetchTransactions = jest.mocked(service.fetchTransactions);
const fetchSummary = jest.mocked(service.fetchSummary);
const deleteTransaction = jest.mocked(service.deleteTransaction);

const transactions: Transaction[] = [
    { id: 1, user_id: "user_1", title: "Salary", amount: 1000, type: "income", category: "income" },
    { id: 2, user_id: "user_1", title: "Rent", amount: -800, type: "expense", category: "bills" },
];

beforeEach(() => {
    jest.clearAllMocks();
    fetchTransactions.mockResolvedValue(transactions);
    fetchSummary.mockResolvedValue({ balance: 200, income: 1000, expenses: 800 });
});

describe("useTransactions", () => {
    it("loads transactions and summary for the user", async () => {
        const { result } = renderHook(() => useTransactions("user_1"));
        expect(result.current.isLoading).toBe(true);

        await act(() => result.current.loadData());

        expect(fetchTransactions).toHaveBeenCalledWith("user_1", expect.any(Function));
        expect(result.current.transactions).toEqual(transactions);
        expect(result.current.summary).toEqual({ balance: 200, income: 1000, expenses: 800 });
        expect(result.current.isLoading).toBe(false);
        expect(result.current.error).toBeNull();
    });

    it("passes a token provider backed by Clerk", async () => {
        const { result } = renderHook(() => useTransactions("user_1"));
        await act(() => result.current.loadData());

        const tokenProvider = fetchTransactions.mock.calls[0][1];
        await expect(tokenProvider?.()).resolves.toBe("token");
    });

    it("does nothing without a user id", async () => {
        const { result } = renderHook(() => useTransactions(undefined));
        await act(() => result.current.loadData());
        expect(fetchTransactions).not.toHaveBeenCalled();
    });

    it("exposes an error message and stops loading when a request fails", async () => {
        fetchSummary.mockRejectedValue(new Error("Server unavailable"));
        const { result } = renderHook(() => useTransactions("user_1"));

        await act(() => result.current.loadData());

        expect(result.current.error).toBe("Server unavailable");
        expect(result.current.isLoading).toBe(false);
    });

    it("removes a deleted transaction and refreshes totals", async () => {
        const { result } = renderHook(() => useTransactions("user_1"));
        await act(() => result.current.loadData());

        fetchTransactions.mockResolvedValue([transactions[0]]);
        await act(() => result.current.removeTransaction(2));

        expect(deleteTransaction).toHaveBeenCalledWith(2, expect.any(Function));
        await waitFor(() => expect(result.current.transactions).toEqual([transactions[0]]));
        expect(fetchSummary).toHaveBeenCalledTimes(2);
    });

    it("rethrows delete failures so the screen can show them", async () => {
        deleteTransaction.mockRejectedValue(new Error("Forbidden"));
        const { result } = renderHook(() => useTransactions("user_1"));

        await expect(act(() => result.current.removeTransaction(2))).rejects.toThrow("Forbidden");
    });
});
