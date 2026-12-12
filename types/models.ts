export type TransactionType = "income" | "expense";

export type CategoryId = "food" | "shopping" | "transportation" | "entertainment" | "bills" | "income" | "other";

/** A transaction as returned by the API. Amounts are signed: expenses are negative. */
export interface Transaction {
    id: number | string;
    user_id: string;
    title: string;
    amount: number | string;
    category: CategoryId | string;
    type: TransactionType;
    created_at?: string;
    timestamp?: string;
}

/** Payload for creating a transaction. */
export interface NewTransaction {
    user_id: string;
    title: string;
    amount: number;
    category: CategoryId;
    type: TransactionType;
}

export interface Summary {
    balance: number;
    income: number;
    /** Always a positive number. */
    expenses: number;
}

/** What the receipt scanner extracts. `amount` is null when it could not be read. */
export interface ReceiptScanResult {
    title: string;
    amount: number | null;
    type: TransactionType;
    category: CategoryId;
}

/** Returns the current Clerk session token, or null when signed out. */
export type TokenProvider = () => Promise<string | null>;
