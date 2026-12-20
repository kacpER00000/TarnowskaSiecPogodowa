import { apiRequest, type ApiRequestOptions } from "./client";
import type {
    ApiKeyDTO,
    ApiKeyListDTO,
    AssignApiKeyRequest,
    GetApiKeysParams,
    GetUserApiKeysParams,
} from "./types/api_keys";

const API_KEYS_BASE_PATH = "/api/api-keys";

type RequestOptions = Omit<ApiRequestOptions, "method" | "body">;

export function getApiKeys(
    params?: GetApiKeysParams,
    options?: RequestOptions
): Promise<ApiKeyListDTO> {
    const query = new URLSearchParams();
    if (params?.page !== undefined) {
        query.set("page", String(params.page));
    }
    if (params?.userId !== undefined) {
        query.set("userId", params.userId);
    }
    if (params?.stationId !== undefined) {
        query.set("stationId", params.stationId);
    }
    const queryString = query.toString();
    const path = queryString
        ? `${API_KEYS_BASE_PATH}?${queryString}`
        : API_KEYS_BASE_PATH;

    return apiRequest<ApiKeyListDTO>(path, {
        ...options,
        method: "GET",
    });
}

export function getUserApiKeys(
    params?: GetUserApiKeysParams,
    options?: RequestOptions
): Promise<ApiKeyListDTO> {
    const query = new URLSearchParams();
    if (params?.page !== undefined) {
        query.set("page", String(params.page));
    }
    const queryString = query.toString();
    const path = queryString
        ? `${API_KEYS_BASE_PATH}/my?${queryString}`
        : `${API_KEYS_BASE_PATH}/my`;

    return apiRequest<ApiKeyListDTO>(path, {
        ...options,
        method: "GET",
    });
}

export function getApiKeyById(
    id: string,
    options?: RequestOptions
): Promise<ApiKeyDTO> {
    return apiRequest<ApiKeyDTO>(
        `${API_KEYS_BASE_PATH}/${encodeURIComponent(id)}`,
        {
            ...options,
            method: "GET",
        }
    );
}

export function createApiKey(options?: RequestOptions): Promise<ApiKeyDTO> {
    return apiRequest<ApiKeyDTO>(API_KEYS_BASE_PATH, {
        ...options,
        method: "POST",
    });
}

export function assignApiKey(
    id: string,
    payload: AssignApiKeyRequest,
    options?: RequestOptions
): Promise<ApiKeyDTO> {
    return apiRequest<ApiKeyDTO>(
        `${API_KEYS_BASE_PATH}/${encodeURIComponent(id)}/assign`,
        {
            ...options,
            method: "PUT",
            body: payload,
        }
    );
}

export function revokeApiKey(
    id: string,
    options?: RequestOptions
): Promise<void> {
    return apiRequest<void>(`${API_KEYS_BASE_PATH}/${encodeURIComponent(id)}`, {
        ...options,
        method: "DELETE",
    });
}

export const apiKeysApi = {
    getApiKeys,
    getUserApiKeys,
    getApiKeyById,
    createApiKey,
    assignApiKey,
    revokeApiKey,
};
