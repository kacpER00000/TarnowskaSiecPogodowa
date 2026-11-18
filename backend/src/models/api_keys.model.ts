export interface ApiKey {
  id: string;
  keyHash: string;
  stationId: string;
  userId: string;
  createdAt: Date;
  expiresAt: Date;
  revokedAt: Date;
  lastUsedAt: Date;
}
