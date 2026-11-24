import type { ApiKey } from '../../models/api_keys.model.js';
import type {CreateApiKeyRequest, FirstApiKey} from "../../types/types.js";

export type UpdateApiKeyDTO = Partial<Omit<ApiKey, 'id' | 'createdAt'>>;

export interface IApiKeyRepository {
    findAll(): Promise<ApiKey[]>;
    findById(id: string): Promise<ApiKey>;
    findByApiKey(apiKey: string): Promise<ApiKey>;
    findByStationId(stationId: string): Promise<ApiKey[]>;
    findByUserId(userId: string): Promise<ApiKey[]>;
    create(ownerId: string): Promise<FirstApiKey>;
    update(ownerId: string, id: string, data: UpdateApiKeyDTO): Promise<ApiKey>;
    delete(ownerId: string, id: string): Promise<boolean>;
    hardDelete(id: string): Promise<boolean>;
}
