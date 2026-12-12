interface ClerkLikeError {
    errors?: { message?: string; longMessage?: string }[];
}

/** Gets a user-facing message out of anything thrown, including Clerk API errors. */
export function errorMessage(err: unknown, fallback = "Something went wrong. Please try again."): string {
    if (err && typeof err === "object") {
        const first = (err as ClerkLikeError).errors?.[0];
        if (first?.longMessage || first?.message) return (first.longMessage || first.message) as string;
        if (err instanceof Error && err.message) return err.message;
    }
    if (typeof err === "string" && err) return err;
    return fallback;
}
