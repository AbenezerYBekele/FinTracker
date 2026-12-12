import type { TransactionType } from "../types/models";
import { config } from "./config";

function createFormatter(currency: string): Intl.NumberFormat {
    try {
        return new Intl.NumberFormat(undefined, { style: "currency", currency });
    } catch {
        // Unknown currency code in config: fall back rather than crash.
        return new Intl.NumberFormat(undefined, { style: "currency", currency: "USD" });
    }
}

const currencyFormatter = createFormatter(config.currency);

/** The symbol shown next to amount inputs, e.g. "$" or "€". */
export const currencySymbol =
    currencyFormatter.formatToParts(0).find((part) => part.type === "currency")?.value ?? "$";

/** Rounds to whole cents so float noise (0.1 + 0.2) never reaches the API. */
export function roundToCents(value: number): number {
    return Math.round(value * 100) / 100;
}

/**
 * Parses user or AI supplied input such as "$1,234.50" into a number.
 * Returns NaN when there is no usable number.
 */
export function parseAmount(input: unknown): number {
    if (typeof input === "number") return input;
    if (typeof input !== "string") return NaN;
    const cleaned = input.replace(/[^0-9.-]/g, "");
    if (cleaned === "" || cleaned === "-" || cleaned === ".") return NaN;
    return Number(cleaned);
}

/** Formats a number in the configured currency, e.g. 1234.5 -> "$1,234.50". */
export function formatCurrency(value: unknown): string {
    const number = Number(value);
    return currencyFormatter.format(Number.isFinite(number) ? number : 0);
}

/**
 * The API stores expenses as negative amounts and income as positive ones.
 * This is the single place that applies that convention.
 */
export function toSignedAmount(amount: number, type: TransactionType): number {
    const magnitude = roundToCents(Math.abs(amount));
    return type === "expense" ? -magnitude : magnitude;
}
