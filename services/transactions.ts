import type { NewTransaction, Summary, TokenProvider, Transaction } from "../types/models";
import { ApiError, apiRequest } from "./apiClient";

const toNumber = (value: unknown): number => {
    const number = Number(value);
    return Number.isFinite(number) ? number : 0;
};

interface RawSummary {
    balance?: unknown;
    income?: unknown;
    expense?: unknown;
    expenses?: unknown;
}

/**
 * The summary endpoint has returned both `expense` and `expenses` over time;
 * normalise to one shape so the UI never renders NaN.
 */
export function normalizeSummary(data: RawSummary | null | undefined): Summary {
    return {
        balance: toNumber(data?.balance),
        income: toNumber(data?.income),
        expenses: Math.abs(toNumber(data?.expenses ?? data?.expense)),
    };
}

export async function fetchTransactions(userId: string, getToken?: TokenProvider): Promise<Transaction[]> {
    try {
        const data = await apiRequest<unknown>(`/transactions/${encodeURIComponent(userId)}`, { getToken });
        return Array.isArray(data) ? (data as Transaction[]) : [];
    } catch (err) {
        // Older API versions answer 404 when a user has no transactions yet.
        if (err instanceof ApiError && err.status === 404) return [];
        throw err;
    }
}

export async function fetchSummary(userId: string, getToken?: TokenProvider): Promise<Summary> {
    const data = await apiRequest<RawSummary>(`/transactions/summary/${encodeURIComponent(userId)}`, { getToken });
    return normalizeSummary(data);
}

export function createTransaction(transaction: NewTransaction, getToken?: TokenProvider): Promise<Transaction> {
    return apiRequest<Transaction>("/transactions", { method: "POST", body: transaction, getToken });
}

export function deleteTransaction(id: Transaction["id"], getToken?: TokenProvider): Promise<unknown> {
    return apiRequest(`/transactions/${encodeURIComponent(String(id))}`, { method: "DELETE", getToken });
}
