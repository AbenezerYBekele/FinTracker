import { parseReceiptResponse } from "../receiptParser";

describe("parseReceiptResponse", () => {
    it("parses the JSON format requested from Gemini", () => {
        const text = JSON.stringify({ title: "Trader Joe's", amount: 23.4, type: "expense", category: "food" });
        expect(parseReceiptResponse(text)).toEqual({
            title: "Trader Joe's",
            amount: 23.4,
            type: "expense",
            category: "food",
        });
    });

    it("handles JSON wrapped in markdown code fences", () => {
        const text = '```json\n{"title":"Payroll","amount":"1,500.00","type":"Income","category":"income"}\n```';
        expect(parseReceiptResponse(text)).toMatchObject({ title: "Payroll", amount: 1500, type: "income" });
    });

    it("falls back to Key: value lines and keeps colons in the title", () => {
        const text = "Title: Joe's: Deli\nAmount: $12.99\nType: expense";
        expect(parseReceiptResponse(text)).toEqual({
            title: "Joe's: Deli",
            amount: 12.99,
            type: "expense",
            category: "other",
        });
    });

    it("defaults unknown or missing values instead of throwing", () => {
        expect(parseReceiptResponse("")).toEqual({ title: "", amount: null, type: "expense", category: "other" });
        expect(parseReceiptResponse('{"title":"X","amount":0,"type":"refund","category":"crypto"}')).toEqual({
            title: "X",
            amount: null,
            type: "expense",
            category: "other",
        });
    });
});
