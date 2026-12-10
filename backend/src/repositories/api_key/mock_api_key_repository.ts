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
        const apiKeyEntry = this.apiKeys.find((entry) => entry.id === id);
        if (!apiKeyEntry) {
            throw new Error("Nie znaleziono klucza API.");
        }
        if (apiKeyEntry.userId !== ownerId) {
            throw new Error("Brak uprawnień do edycji tego zasobu.");
        }
        const revokedApiKeyEntry = { ...apiKeyEntry, revokedAt: new Date(), stationId: null };
        this.apiKeys = this.apiKeys.map((entry) => entry.id === revokedApiKeyEntry.id ? revokedApiKeyEntry : entry);
        return Promise.resolve(true);
    }

    hardDelete(id: string): Promise<boolean> {
        const index = this.apiKeys.findIndex((entry) => entry.id === id);
        if (index === -1) {
            return Promise.resolve(false);
        }
        this.apiKeys.splice(index, 1);
        return Promise.resolve(true);
    }

    findAll(): Promise<ApiKey[]> {
        return Promise.resolve(this.apiKeys);
    }

    findById(id: string): Promise<ApiKey> {
        const apiKey = this.apiKeys.find((k) => k.id === id);
        if (!apiKey) {
            throw new Error("Nie znaleziono klucza API.");
        }
        return Promise.resolve(apiKey);
    }

    async findByApiKey(apiKey: string): Promise<ApiKey> {
        for (const k of this.apiKeys) {
            const isMatch = await compare(apiKey, k.keyHash);
            if (isMatch) {
                return k;
            }
        }
        throw new Error("Api key not found");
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
            throw new Error("Nie znaleziono klucza API.");
        }
        if(apiKey.userId !== ownerId) {
            throw new Error("Brak uprawnień do edycji tego zasobu.");
        }

        const updatedApiKey: ApiKey = {
            ...apiKey,
            ...data,
        };
        this.apiKeys = this.apiKeys.map((k) => updatedApiKey.id === k.id ? updatedApiKey : k);
        return Promise.resolve(updatedApiKey);
    }
}
