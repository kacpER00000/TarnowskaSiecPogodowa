import type { IApiKeyRepository, UpdateApiKeyDTO } from "./api_keys.repository.js";
import type { ApiKey } from "../../models/api_keys.model.js";
import {generateApiKey} from "../../utils/generate_api_key.js";
import {compare, genSalt, hash} from "bcryptjs";
import type {CreateApiKeyRequest, FirstApiKey} from "../../types/types.js";
import {add} from "date-fns";

export class MockApiKeyRepository implements IApiKeyRepository {
    private static numOfApiKeys = 0;

    constructor(private apiKeys: ApiKey[] = []) {
        MockApiKeyRepository.numOfApiKeys = Math.max(MockApiKeyRepository.numOfApiKeys, apiKeys.length);
    }

    public async create(ownerId: string): Promise<FirstApiKey> {
        const apiKey: string = generateApiKey("test");
        const salt = await genSalt(10);
        const hashedApiKey = await hash(apiKey, salt);

        MockApiKeyRepository.numOfApiKeys++;
        const apiKeyEntry: ApiKey = {
            id: MockApiKeyRepository.numOfApiKeys.toString(),
            keyHash: hashedApiKey,
            stationId: null,
            userId: ownerId,
            createdAt: new Date(),
            expiresAt: add(new Date(), {
                months: 3
            }),
            revokedAt: null,
            lastUsedAt: new Date(),
        };
        this.apiKeys.push(apiKeyEntry);
        return Promise.resolve({...apiKeyEntry, apiKey});
    }

    delete(ownerId: string, id: string): Promise<boolean> {
        const apiKeyEntry = this.apiKeys.find((entry) => entry.stationId === id);
        if (!apiKeyEntry) {
            throw new Error("Api key not found");
        }
        if(apiKeyEntry.userId !== ownerId) {
            throw new Error("You are not allowed to edit this resource.");
        }
        const revokedApiKeyEntry = {...apiKeyEntry, revokedAt: new Date()};
        this.apiKeys = this.apiKeys.map((entry) => entry.id === revokedApiKeyEntry.id ? revokedApiKeyEntry : entry);
        return Promise.resolve(true);
    }

    findAll(): Promise<ApiKey[]> {
        return Promise.resolve(this.apiKeys);
    }

    findById(id: string): Promise<ApiKey> {
        const apiKey = this.apiKeys.find((k) => k.id === id);
        if (!apiKey) {
            throw new Error("Api key not found");
        }
        return Promise.resolve(apiKey);
    }

    findByApiKey(apiKey: string): Promise<ApiKey> {
        const apiKeyEntry = this.apiKeys.find(async (k) => await compare(apiKey, k.keyHash));
        if (!apiKeyEntry) {
            throw new Error("Api key not found");
        }
        return Promise.resolve(apiKeyEntry);
    }

    findByStationId(stationId: string): Promise<ApiKey[]> {
        const apiKeys = this.apiKeys.filter((k) => k.stationId === stationId);
        return Promise.resolve(apiKeys);
    }

    findByUserId(userId: string): Promise<ApiKey[]> {
        const apiKeys = this.apiKeys.filter((k) => k.userId === userId);
        return Promise.resolve(apiKeys);
    }

    update(ownerId: string, id: string, data: UpdateApiKeyDTO): Promise<ApiKey> {
        const apiKey = this.apiKeys.find((k) => k.id === id);
        if (!apiKey) {
            throw new Error("Api key not found");
        }
        if(apiKey.userId !== ownerId) {
            throw new Error("You are not allowed to edit this resource.");
        }

        const updatedApiKey: ApiKey = {
            ...apiKey,
            ...data,
        };
        this.apiKeys = this.apiKeys.map((k) => updatedApiKey.id === k.id ? updatedApiKey : k);
        return Promise.resolve(updatedApiKey);
    }
}
