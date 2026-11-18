import type { CreateApiKeyDTO, IApiKeyRepository, UpdateApiKeyDTO } from "./api_keys.repository.js";
import type { ApiKey } from "../../models/api_keys.model.js";

export class MockApiKeyRepository implements IApiKeyRepository {
    private static numOfApiKeys = 0;

    constructor(private apiKeys: ApiKey[] = []) {
    }

    create(data: CreateApiKeyDTO): Promise<ApiKey> {
        MockApiKeyRepository.numOfApiKeys++;
        const apiKey: ApiKey = {
            id: MockApiKeyRepository.numOfApiKeys.toString(),
            ...data,
            createdAt: new Date(),
        };
        this.apiKeys.push(apiKey);
        return Promise.resolve(apiKey);
    }

    delete(id: string): Promise<boolean> {
        const apiKey: ApiKey | undefined = this.apiKeys.find((k) => k.id === id);
        if (!apiKey) {
            return Promise.resolve(false);
        }
        this.apiKeys.splice(this.apiKeys.indexOf(apiKey), 1);
        return Promise.resolve(true);
    }

    findAll(): Promise<ApiKey[]> {
        return Promise.resolve(this.apiKeys);
    }

    findById(id: string): Promise<ApiKey | null> {
        const apiKey = this.apiKeys.find((k) => k.id === id);
        if (!apiKey) {
            return Promise.resolve(null);
        }
        return Promise.resolve(apiKey);
    }

    findByKeyHash(keyHash: string): Promise<ApiKey | null> {
        const apiKey = this.apiKeys.find((k) => k.keyHash === keyHash);
        if (!apiKey) {
            return Promise.resolve(null);
        }
        return Promise.resolve(apiKey);
    }

    findByStationId(stationId: string): Promise<ApiKey[]> {
        const apiKeys = this.apiKeys.filter((k) => k.stationId === stationId);
        return Promise.resolve(apiKeys);
    }

    findByUserId(userId: string): Promise<ApiKey[]> {
        const apiKeys = this.apiKeys.filter((k) => k.userId === userId);
        return Promise.resolve(apiKeys);
    }

    update(id: string, data: UpdateApiKeyDTO): Promise<ApiKey | null> {
        const apiKey = this.apiKeys.find((k) => k.id === id);
        if (!apiKey) {
            return Promise.resolve(null);
        }
        const updatedApiKey: ApiKey = {
            ...apiKey,
            ...data,
        };
        this.apiKeys = this.apiKeys.map((k) => updatedApiKey.id === k.id ? updatedApiKey : k);
        return Promise.resolve(updatedApiKey);
    }
}
