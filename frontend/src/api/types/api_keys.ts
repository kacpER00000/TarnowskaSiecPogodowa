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

export interface GetApiKeysParams {
    userId?: string;
    stationId?: string;
}

export interface AssignApiKeyRequest {
    stationId: string;
}
