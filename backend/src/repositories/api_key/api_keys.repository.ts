import type { ApiKey } from '../../models/api_keys.model.js';

export type CreateApiKeyDTO = Omit<ApiKey, 'id' | 'createdAt'>;
export type UpdateApiKeyDTO = Partial<Omit<ApiKey, 'id' | 'createdAt'>>;

export interface IApiKeyRepository {
    findAll(): Promise<ApiKey[]>;
    findById(id: string): Promise<ApiKey | null>;
    findByKeyHash(keyHash: string): Promise<ApiKey | null>;
    findByStationId(stationId: string): Promise<ApiKey[]>;
    findByUserId(userId: string): Promise<ApiKey[]>;
    create(data: CreateApiKeyDTO): Promise<ApiKey>;
    update(id: string, data: UpdateApiKeyDTO): Promise<ApiKey | null>;
    delete(id: string): Promise<boolean>;
}
