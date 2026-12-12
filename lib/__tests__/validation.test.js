import { isValidEmail, MAX_TITLE_LENGTH, validateTransaction } from "../validation";

const valid = { title: "Coffee", amount: "4.50", category: "food", type: "expense" };

describe("validateTransaction", () => {
    it("accepts a complete transaction", () => {
        expect(validateTransaction(valid)).toEqual({});
    });

    it("requires a non-blank title", () => {
        expect(validateTransaction({ ...valid, title: "   " })).toHaveProperty("title");
    });

    it("rejects overly long titles", () => {
        const title = "x".repeat(MAX_TITLE_LENGTH + 1);
        expect(validateTransaction({ ...valid, title })).toHaveProperty("title");
    });

    it.each([["0"], ["-5"], ["abc"], [""]])("rejects amount %p", (amount) => {
        expect(validateTransaction({ ...valid, amount })).toHaveProperty("amount");
    });

    it("rejects unknown categories and types", () => {
        const errors = validateTransaction({ ...valid, category: "crypto", type: "transfer" });
        expect(errors).toHaveProperty("category");
        expect(errors).toHaveProperty("type");
    });
});

describe("isValidEmail", () => {
    it("accepts normal addresses and rejects malformed ones", () => {
        expect(isValidEmail("ada@example.com")).toBe(true);
        expect(isValidEmail("ada@example")).toBe(false);
        expect(isValidEmail("ada example.com")).toBe(false);
    });
});
