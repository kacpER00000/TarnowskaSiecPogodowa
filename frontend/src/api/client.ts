export const API_BASE_URL =
    process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";

export interface ApiValidationErrorDetail {
    path: string;
    message: string;
}

interface ApiErrorPayload {
    error?: string;
    message?: string;
    details?: ApiValidationErrorDetail[];
}

export class ApiError extends Error {
    public readonly status: number;
    public readonly details?: ApiValidationErrorDetail[];

    constructor(
        status: number,
        message: string,
        details?: ApiValidationErrorDetail[]
    ) {
        super(message);
        this.name = "ApiError";
        this.status = status;
        this.details = details;
    }
}

export interface ApiRequestOptions
    extends Omit<RequestInit, "body" | "headers"> {
    body?: unknown;
    headers?: HeadersInit;
}

export async function apiRequest<T>(
    path: string,
    options: ApiRequestOptions = {}
): Promise<T> {
    const { body, headers: customHeaders, ...rest } = options;

    const headers = new Headers(customHeaders);
    const hasBody = body !== undefined;

    if (hasBody && !headers.has("Content-Type")) {
        headers.set("Content-Type", "application/json");
    }

    const response = await fetch(`${API_BASE_URL}${path}`, {
        credentials: "include",
        ...rest,
        headers,
        body: hasBody ? JSON.stringify(body) : undefined,
    });

    if (!response.ok) {
        let message = response.statusText || "Request failed";
        let details: ApiValidationErrorDetail[] | undefined;

        const contentType = response.headers.get("content-type") ?? "";
        if (contentType.includes("application/json")) {
            try {
                const payload = (await response.json()) as ApiErrorPayload;
                message = payload.error ?? payload.message ?? message;
                details = payload.details;
            } catch {

            }
        }

        throw new ApiError(response.status, message, details);
    }

    if (response.status === 204) {
        return undefined as T;
    }

    const text = await response.text();
    if (!text) {
        return undefined as T;
    }

    return JSON.parse(text) as T;
}
