import { config } from "../lib/config";

export class ApiError extends Error {
    constructor(message, status) {
        super(message);
        this.name = "ApiError";
        this.status = status;
    }
}

/**
 * fetch wrapper used by every backend call (`path` is relative to the API
 * base URL, or a full URL for another endpoint we own):
 *  - attaches the Clerk session token as a Bearer header so the server can
 *    verify who is calling instead of trusting a user id from the client
 *  - turns non-2xx responses into ApiError with a readable message
 *  - parses JSON bodies
 */
export async function apiRequest(path, { method = "GET", body, getToken } = {}) {
    const headers = { Accept: "application/json" };
    if (body !== undefined) headers["Content-Type"] = "application/json";

    const token = getToken ? await getToken() : null;
    if (token) headers.Authorization = `Bearer ${token}`;

    let response;
    try {
        const url = /^https?:\/\//.test(path) ? path : `${config.apiUrl}${path}`;
        response = await fetch(url, {
            method,
            headers,
            body: body !== undefined ? JSON.stringify(body) : undefined,
        });
    } catch {
        throw new ApiError("Could not reach the server. Check your connection and try again.", 0);
    }

    const text = await response.text();
    let data = null;
    if (text) {
        try {
            data = JSON.parse(text);
        } catch {
            data = text;
        }
    }

    if (!response.ok) {
        const serverMessage = data && typeof data === "object" ? data.message || data.error : null;
        throw new ApiError(serverMessage || `Request failed (${response.status})`, response.status);
    }

    return data;
}
