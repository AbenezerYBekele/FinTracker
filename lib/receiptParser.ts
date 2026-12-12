import { isCategoryId } from "../constants/categories";
import type { ReceiptScanResult } from "../types/models";
import { parseAmount, roundToCents } from "./money";

const EMPTY_RESULT: ReceiptScanResult = { title: "", amount: null, type: "expense", category: "other" };

type RawFields = Record<string, unknown>;

function normalize(raw: RawFields): ReceiptScanResult {
    const amount = parseAmount(raw.amount);
    const type = String(raw.type ?? "").toLowerCase().trim();
    const category = String(raw.category ?? "").toLowerCase().trim();

    return {
        title: String(raw.title ?? "").trim(),
        amount: Number.isFinite(amount) && amount > 0 ? roundToCents(amount) : null,
        type: type === "income" ? "income" : "expense",
        category: isCategoryId(category) ? category : "other",
    };
}

/** Reads "Key: value" lines. Splits on the first colon only, so "Title: Joe's: Deli" keeps its colon. */
function parseKeyValueLines(text: string): RawFields {
    const fields: RawFields = {};
    for (const line of text.split("\n")) {
        const separator = line.indexOf(":");
        if (separator === -1) continue;
        const key = line.slice(0, separator).trim().toLowerCase();
        fields[key] = line.slice(separator + 1).trim();
    }
    return fields;
}

/**
 * Turns the model's output into a ReceiptScanResult.
 * Prefers JSON (what we ask Gemini for) and falls back to "Key: value"
 * lines. Never throws: missing fields come back empty for the user to fill in.
 */
export function parseReceiptResponse(text: unknown): ReceiptScanResult {
    if (typeof text !== "string" || !text.trim()) return { ...EMPTY_RESULT };

    const withoutFences = text.replace(/```(?:json)?/gi, "").trim();
    try {
        const parsed: unknown = JSON.parse(withoutFences);
        if (parsed && typeof parsed === "object") return normalize(parsed as RawFields);
    } catch {
        // Not JSON; fall through to the line format.
    }

    return normalize(parseKeyValueLines(withoutFences));
}
