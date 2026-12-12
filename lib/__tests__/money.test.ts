import { formatCurrency, parseAmount, roundToCents, toSignedAmount } from "../money";

describe("parseAmount", () => {
    it.each([
        ["12.50", 12.5],
        ["$1,234.56", 1234.56],
        [" 7 ", 7],
        [42, 42],
    ])("parses %p as %p", (input, expected) => {
        expect(parseAmount(input)).toBe(expected);
    });

    it.each([[""], ["abc"], ["$"], [null], [undefined], ["."]])("returns NaN for %p", (input) => {
        expect(parseAmount(input)).toBeNaN();
    });
});

describe("roundToCents", () => {
    it("removes floating point noise", () => {
        expect(roundToCents(0.1 + 0.2)).toBe(0.3);
        expect(roundToCents(10.005)).toBe(10.01);
    });
});

describe("toSignedAmount", () => {
    it("makes expenses negative and income positive regardless of input sign", () => {
        expect(toSignedAmount(25, "expense")).toBe(-25);
        expect(toSignedAmount(-25, "expense")).toBe(-25);
        expect(toSignedAmount(-25, "income")).toBe(25);
        expect(toSignedAmount(19.999, "income")).toBe(20);
    });
});

describe("formatCurrency", () => {
    it("formats as US dollars", () => {
        expect(formatCurrency(1234.5)).toBe("$1,234.50");
        expect(formatCurrency("8")).toBe("$8.00");
    });

    it("never renders NaN", () => {
        expect(formatCurrency(undefined)).toBe("$0.00");
        expect(formatCurrency("not a number")).toBe("$0.00");
    });
});
