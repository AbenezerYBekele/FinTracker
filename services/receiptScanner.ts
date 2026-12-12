import { CATEGORY_IDS } from "../constants/categories";
import { config } from "../lib/config";
import { parseReceiptResponse } from "../lib/receiptParser";
import type { ReceiptScanResult, TokenProvider } from "../types/models";
import { apiRequest } from "./apiClient";

export const GEMINI_MODEL = "gemini-2.5-flash";

const PROMPT = `You are reading a photo of a receipt or payslip.
Return JSON with:
- title: the merchant or payer name, short
- amount: the final total as a number, without currency symbols
- type: "expense" for purchases and bills, "income" for pay, refunds or deposits
- category: one of ${CATEGORY_IDS.join(", ")}
If a value cannot be read, use an empty string (or 0 for amount).`;

interface GeminiResponse {
    candidates?: { content?: { parts?: { text?: string }[] } }[];
}

const RESPONSE_SCHEMA = {
    type: "OBJECT",
    properties: {
        title: { type: "STRING" },
        amount: { type: "NUMBER" },
        type: { type: "STRING", enum: ["income", "expense"] },
        category: { type: "STRING", enum: CATEGORY_IDS },
    },
    required: ["title", "amount", "type", "category"],
};

async function scanViaBackend(base64Image: string, getToken?: TokenProvider): Promise<ReceiptScanResult> {
    const data = await apiRequest<unknown>(config.receiptScanUrl, {
        method: "POST",
        body: { image: base64Image, mimeType: "image/jpeg" },
        getToken,
    });
    return parseReceiptResponse(typeof data === "string" ? data : JSON.stringify(data));
}

async function scanViaGemini(base64Image: string): Promise<ReceiptScanResult> {
    const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent`,
        {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "x-goog-api-key": config.geminiApiKey,
            },
            body: JSON.stringify({
                contents: [
                    {
                        parts: [
                            { text: PROMPT },
                            { inlineData: { mimeType: "image/jpeg", data: base64Image } },
                        ],
                    },
                ],
                generationConfig: {
                    responseMimeType: "application/json",
                    responseSchema: RESPONSE_SCHEMA,
                    temperature: 0,
                },
            }),
        }
    );

    if (!response.ok) {
        throw new Error(`Receipt scan failed (${response.status}). Please try again.`);
    }

    const data = (await response.json()) as GeminiResponse;
    const text = data?.candidates?.[0]?.content?.parts?.[0]?.text ?? "";
    return parseReceiptResponse(text);
}

/**
 * Extracts { title, amount, type, category } from a base64 JPEG.
 *
 * In production the image goes to our own backend (EXPO_PUBLIC_RECEIPT_SCAN_URL),
 * which holds the Gemini key. Calling Gemini directly is a development fallback.
 */
export async function scanReceipt(
    base64Image: string,
    { getToken }: { getToken?: TokenProvider } = {}
): Promise<ReceiptScanResult> {
    if (config.receiptScanUrl) return scanViaBackend(base64Image, getToken);
    if (config.geminiApiKey) return scanViaGemini(base64Image);
    throw new Error(
        "Receipt scanning is not configured. Set EXPO_PUBLIC_RECEIPT_SCAN_URL (or EXPO_PUBLIC_GEMINI_API_KEY for local development)."
    );
}
