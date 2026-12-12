/**
 * Formats an ISO date string as e.g. "May 20, 2025".
 * Returns an empty string for missing or invalid input.
 *
 * @param {string | null | undefined} dateString e.g. "2025-05-20T10:00:00.000Z"
 * @returns {string}
 */
export function formatDate(dateString) {
    if (!dateString) return "";

    const date = new Date(dateString);
    if (Number.isNaN(date.getTime())) return "";

    return date.toLocaleDateString("en-US", {
        year: "numeric",
        month: "long",
        day: "numeric",
        timeZone: "UTC",
    });
}
