/** Pulls the most useful message out of a Clerk API error. */
export function clerkErrorMessage(err, fallback = "Something went wrong. Please try again.") {
    const first = err?.errors?.[0];
    return first?.longMessage || first?.message || err?.message || fallback;
}
