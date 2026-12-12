import { formatDate } from "../format";

describe("formatDate", () => {
    it("formats an ISO string in UTC", () => {
        expect(formatDate("2025-05-20T23:30:00.000Z")).toBe("May 20, 2025");
    });

    it("returns an empty string for missing or invalid dates", () => {
        expect(formatDate(null)).toBe("");
        expect(formatDate(undefined)).toBe("");
        expect(formatDate("not a date")).toBe("");
    });
});
