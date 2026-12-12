import { useAuth } from "@clerk/clerk-expo";
import { useCallback, useEffect, useRef, useState } from "react";
import {
    deleteTransaction,
    fetchSummary,
    fetchTransactions,
    normalizeSummary,
} from "../services/transactions";

const EMPTY_SUMMARY = normalizeSummary({});

/**
 * Loads a user's transactions and balance summary.
 *
 * `isLoading` is only true until the first load finishes, so refetching
 * (pull-to-refresh, returning to the screen) keeps the current list on screen
 * instead of flashing a full-page spinner.
 */
export function useTransactions(userId) {
    const { getToken } = useAuth();
    // Keep the latest getToken without making loadData change identity.
    const getTokenRef = useRef(getToken);
    useEffect(() => {
        getTokenRef.current = getToken;
    }, [getToken]);

    const [transactions, setTransactions] = useState([]);
    const [summary, setSummary] = useState(EMPTY_SUMMARY);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState(null);

    const loadData = useCallback(async () => {
        if (!userId) return;
        const tokenProvider = () => getTokenRef.current();
        try {
            const [nextTransactions, nextSummary] = await Promise.all([
                fetchTransactions(userId, tokenProvider),
                fetchSummary(userId, tokenProvider),
            ]);
            setTransactions(nextTransactions);
            setSummary(nextSummary);
            setError(null);
        } catch (err) {
            setError(err.message || "Something went wrong loading your transactions.");
        } finally {
            setIsLoading(false);
        }
    }, [userId]);

    /** Deletes a transaction. Throws on failure so the caller can tell the user. */
    const removeTransaction = useCallback(
        async (id) => {
            await deleteTransaction(id, () => getTokenRef.current());
            setTransactions((current) => current.filter((transaction) => transaction.id !== id));
            await loadData(); // refresh the summary totals
        },
        [loadData]
    );

    return { transactions, summary, isLoading, error, loadData, removeTransaction };
}
