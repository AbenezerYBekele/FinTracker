/**
 * Central place for runtime configuration. Values come from EXPO_PUBLIC_*
 * environment variables (see .env.example) so no keys live in source code.
 */
export const config = {
    clerkPublishableKey: process.env.EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY ?? "",
    apiUrl: (process.env.EXPO_PUBLIC_API_URL ?? "https://aireceiptscanner.onrender.com").replace(/\/+$/, ""),
    receiptScanUrl: process.env.EXPO_PUBLIC_RECEIPT_SCAN_URL ?? "",
    geminiApiKey: process.env.EXPO_PUBLIC_GEMINI_API_KEY ?? "",
    /** ISO 4217 code used to display amounts, e.g. USD, EUR, ETB. */
    currency: process.env.EXPO_PUBLIC_CURRENCY ?? "USD",
};
