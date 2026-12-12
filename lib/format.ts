/**
 * Formats an ISO date string as e.g. "May 20, 2025" in the device locale.
 * Returns an empty string for missing or invalid input.
 */
export function formatDate(dateString: string | null | undefined, locale?: string): string {
    if (!dateString) return "";

    const date = new Date(dateString);
    if (Number.isNaN(date.getTime())) return "";

    return date.toLocaleDateString(locale, {
        year: "numeric",
        month: "long",
        day: "numeric",
        timeZone: "UTC",
    });
}
