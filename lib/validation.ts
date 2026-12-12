import { isCategoryId } from "../constants/categories";
import type { TransactionType } from "../types/models";
import { parseAmount } from "./money";

export const TRANSACTION_TYPES: readonly TransactionType[] = ["income", "expense"];
export const MAX_TITLE_LENGTH = 100;

export interface TransactionDraft {
    title: string;
    amount: string | number;
    category: string;
    type: string;
}

export type TransactionErrors = Partial<Record<keyof TransactionDraft, string>>;

/**
 * Validates a transaction draft before it is sent to the API.
 * Returns field -> message; empty when the draft is valid.
 */
export function validateTransaction({ title, amount, category, type }: TransactionDraft): TransactionErrors {
    const errors: TransactionErrors = {};

    const trimmedTitle = (title ?? "").trim();
    if (!trimmedTitle) errors.title = "Please enter a transaction title";
    else if (trimmedTitle.length > MAX_TITLE_LENGTH) {
        errors.title = `Title must be ${MAX_TITLE_LENGTH} characters or fewer`;
    }

    const parsed = parseAmount(amount);
    if (!Number.isFinite(parsed) || parsed <= 0) errors.amount = "Please enter a valid amount";

    if (!isCategoryId(category)) errors.category = "Please select a category";
    if (!isTransactionType(type)) errors.type = "Please choose income or expense";

    return errors;
}

export function isTransactionType(value: unknown): value is TransactionType {
    return value === "income" || value === "expense";
}

export function isValidEmail(email: string): boolean {
    return /^\S+@\S+\.\S+$/.test(email);
}
