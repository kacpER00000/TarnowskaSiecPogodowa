export interface ApiKeyDTO {
    id: string;
    apiKey?: string;
    keyHash: string;
    stationId: string | null;
    userId: string;
    expiresAt: string;
    revokedAt: string | null;
    lastUsedAt: string;
}

export interface ApiKeyListDTO {
    apiKeys: ApiKeyDTO[];
    page: number;
    pageCount: number;
    last: boolean;
}

export interface GetApiKeysParams {
    page?: number;
    userId?: string;
    stationId?: string;
}

export interface GetUserApiKeysParams {
    page?: number;
}

export interface AssignApiKeyRequest {
    stationId: string;
}
