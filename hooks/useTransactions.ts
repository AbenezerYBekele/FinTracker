import { useAuth } from "@clerk/clerk-expo";
import { useCallback, useEffect, useRef, useState } from "react";
import { errorMessage } from "../lib/errors";
import {
    deleteTransaction,
    fetchSummary,
    fetchTransactions,
    normalizeSummary,
} from "../services/transactions";
import type { Summary, Transaction } from "../types/models";

const EMPTY_SUMMARY = normalizeSummary({});

/**
 * Loads a user's transactions and balance summary.
 *
 * `isLoading` is only true until the first load finishes, so refetching
 * (pull-to-refresh, returning to the screen) keeps the current list on screen
 * instead of flashing a full-page spinner.
 */
export function useTransactions(userId: string | null | undefined) {
    const { getToken } = useAuth();
    // Keep the latest getToken without making loadData change identity.
    const getTokenRef = useRef(getToken);
    useEffect(() => {
        getTokenRef.current = getToken;
    }, [getToken]);

    const [transactions, setTransactions] = useState<Transaction[]>([]);
    const [summary, setSummary] = useState<Summary>(EMPTY_SUMMARY);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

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
            setError(errorMessage(err, "Something went wrong loading your transactions."));
        } finally {
            setIsLoading(false);
        }
    }, [userId]);

    /** Deletes a transaction. Throws on failure so the caller can tell the user. */
    const removeTransaction = useCallback(
        async (id: Transaction["id"]) => {
            await deleteTransaction(id, () => getTokenRef.current());
            setTransactions((current) => current.filter((transaction) => transaction.id !== id));
            await loadData(); // refresh the summary totals
        },
        [loadData]
    );

    return { transactions, summary, isLoading, error, loadData, removeTransaction };
}
