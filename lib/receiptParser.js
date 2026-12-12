import { CATEGORY_IDS } from "../constants/categories";
import { parseAmount, roundToCents } from "./money";

const EMPTY_RESULT = { title: "", amount: null, type: "expense", category: "other" };

function normalize(raw) {
    const amount = parseAmount(raw.amount);
    const type = String(raw.type ?? "").toLowerCase().trim();
    const category = String(raw.category ?? "").toLowerCase().trim();

    return {
        title: String(raw.title ?? "").trim(),
        amount: Number.isFinite(amount) && amount > 0 ? roundToCents(amount) : null,
        type: type === "income" ? "income" : "expense",
        category: CATEGORY_IDS.includes(category) ? category : "other",
    };
}

/** Reads "Key: value" lines. Splits on the first colon only, so "Title: Joe's: Deli" keeps its colon. */
function parseKeyValueLines(text) {
    const fields = {};
    for (const line of text.split("\n")) {
        const separator = line.indexOf(":");
        if (separator === -1) continue;
        const key = line.slice(0, separator).trim().toLowerCase();
        fields[key] = line.slice(separator + 1).trim();
    }
    return fields;
}

/**
 * Turns the model's text output into { title, amount, type, category }.
 * Prefers JSON (what we ask Gemini for) and falls back to "Key: value"
 * lines. Never throws: missing fields come back empty for the user to fill in.
 */
export function parseReceiptResponse(text) {
    if (typeof text !== "string" || !text.trim()) return { ...EMPTY_RESULT };

    const withoutFences = text.replace(/```(?:json)?/gi, "").trim();
    try {
        const parsed = JSON.parse(withoutFences);
        if (parsed && typeof parsed === "object") return normalize(parsed);
    } catch {
        // Not JSON; fall through to the line format.
    }

    return normalize(parseKeyValueLines(withoutFences));
}
