export interface ApiKey {
    id: string;
    keyHash: string;
    stationId: string | null;
    userId: string;
    createdAt: Date;
    expiresAt: Date;
    revokedAt: Date | null;
    lastUsedAt: Date;
}
