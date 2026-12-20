import type { IApiKeyRepository, UpdateApiKeyDTO } from "./api_keys.repository.js";
import type { ApiKey } from "../../models/api_keys.model.js";
import { generateApiKey } from "../../utils/generate_api_key.js";
import { compare, genSalt, hash } from "bcryptjs";
import type { FirstApiKey } from "../../types/types.js";
import { add } from "date-fns";

export class MockApiKeyRepository implements IApiKeyRepository {
    private static lastId = 0;

    constructor(private apiKeys: ApiKey[] = []) {
        MockApiKeyRepository.lastId = Math.max(MockApiKeyRepository.lastId, apiKeys.length);
    }

    public async create(ownerId: string): Promise<FirstApiKey> {
        const apiKey: string = generateApiKey("test");
        const salt = await genSalt(10);
        const hashedApiKey = await hash(apiKey, salt);

        MockApiKeyRepository.lastId++;
        const apiKeyEntry: ApiKey = {
            id: MockApiKeyRepository.lastId.toString(),
            keyHash: hashedApiKey,
            stationId: null,
            userId: ownerId,
            createdAt: new Date(),
            expiresAt: add(new Date(), { months: 3 }),
            revokedAt: null,
            lastUsedAt: new Date(),
        };
        this.apiKeys.push(apiKeyEntry);
        return Promise.resolve({ ...apiKeyEntry, apiKey });
    }

    public delete(ownerId: string, id: string): Promise<boolean> {
        const apiKeyEntry = this.apiKeys.find((entry) => entry.id === id);
        if (!apiKeyEntry) {
            throw new Error("Nie znaleziono klucza API.");
        }
        if (apiKeyEntry.userId !== ownerId) {
            throw new Error("Brak uprawnień do edycji tego zasobu.");
        }
        const revokedApiKeyEntry = { ...apiKeyEntry, revokedAt: new Date(), stationId: null };
        this.apiKeys = this.apiKeys.map((entry) => (entry.id === revokedApiKeyEntry.id ? revokedApiKeyEntry : entry));
        return Promise.resolve(true);
    }

    public hardDelete(id: string): Promise<boolean> {
        const index = this.apiKeys.findIndex((entry) => entry.id === id);
        if (index === -1) {
            return Promise.resolve(false);
        }
        this.apiKeys.splice(index, 1);
        return Promise.resolve(true);
    }

    public findAll(): Promise<ApiKey[]> {
        return Promise.resolve(this.apiKeys);
    }

    public findById(id: string): Promise<ApiKey> {
        const apiKey = this.apiKeys.find((entry) => entry.id === id);
        if (!apiKey) {
            throw new Error("Nie znaleziono klucza API.");
        }
        return Promise.resolve(apiKey);
    }

    public async findByApiKey(apiKey: string): Promise<ApiKey> {
        for (const entry of this.apiKeys) {
            const isMatch = await compare(apiKey, entry.keyHash);
            if (isMatch) {
                return entry;
            }
        }
        throw new Error("Api key not found");
    }

    public findByStationId(stationId: string): Promise<ApiKey[]> {
        const apiKeys = this.apiKeys.filter((entry) => entry.stationId === stationId);
        return Promise.resolve(apiKeys);
    }

    public findByUserId(userId: string): Promise<ApiKey[]> {
        const apiKeys = this.apiKeys.filter((entry) => entry.userId === userId);
        return Promise.resolve(apiKeys);
    }

    public update(ownerId: string, id: string, data: UpdateApiKeyDTO): Promise<ApiKey> {
        const apiKey = this.apiKeys.find((entry) => entry.id === id);
        if (!apiKey) {
            throw new Error("Nie znaleziono klucza API.");
        }
        if (apiKey.userId !== ownerId) {
            throw new Error("Brak uprawnień do edycji tego zasobu.");
        }

        const updatedApiKey: ApiKey = {
            ...apiKey,
            ...data,
        };
        this.apiKeys = this.apiKeys.map((entry) => (updatedApiKey.id === entry.id ? updatedApiKey : entry));
        return Promise.resolve(updatedApiKey);
    }
}
