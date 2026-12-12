import { apiRequest } from "./apiClient";

const toNumber = (value) => {
    const number = Number(value);
    return Number.isFinite(number) ? number : 0;
};

/**
 * The summary endpoint has returned both `expense` and `expenses` over time;
 * normalise to one shape so the UI never renders NaN.
 */
export function normalizeSummary(data) {
    return {
        balance: toNumber(data?.balance),
        income: toNumber(data?.income),
        expenses: Math.abs(toNumber(data?.expenses ?? data?.expense)),
    };
}

export async function fetchTransactions(userId, getToken) {
    const data = await apiRequest(`/transactions/${encodeURIComponent(userId)}`, { getToken });
    return Array.isArray(data) ? data : [];
}

export async function fetchSummary(userId, getToken) {
    const data = await apiRequest(`/transactions/summary/${encodeURIComponent(userId)}`, { getToken });
    return normalizeSummary(data);
}

export function createTransaction(transaction, getToken) {
    return apiRequest("/transactions", { method: "POST", body: transaction, getToken });
}

export function deleteTransaction(id, getToken) {
    return apiRequest(`/transactions/${encodeURIComponent(id)}`, { method: "DELETE", getToken });
}
