import { CATEGORY_IDS } from "../constants/categories";
import { parseAmount } from "./money";

export const TRANSACTION_TYPES = ["income", "expense"];
export const MAX_TITLE_LENGTH = 100;

/**
 * Validates a transaction draft before it is sent to the API.
 * Returns an object of field -> message; empty when the draft is valid.
 */
export function validateTransaction({ title, amount, category, type }) {
    const errors = {};

    const trimmedTitle = (title ?? "").trim();
    if (!trimmedTitle) errors.title = "Please enter a transaction title";
    else if (trimmedTitle.length > MAX_TITLE_LENGTH) {
        errors.title = `Title must be ${MAX_TITLE_LENGTH} characters or fewer`;
    }

    const parsed = parseAmount(amount);
    if (!Number.isFinite(parsed) || parsed <= 0) errors.amount = "Please enter a valid amount";

    if (!CATEGORY_IDS.includes(category)) errors.category = "Please select a category";
    if (!TRANSACTION_TYPES.includes(type)) errors.type = "Please choose income or expense";

    return errors;
}

export function isValidEmail(email) {
    return /^\S+@\S+\.\S+$/.test(email);
}
