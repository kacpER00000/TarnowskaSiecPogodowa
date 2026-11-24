import type { IApiKeyRepository } from "../repositories/api_key/api_keys.repository.js";
import type { IUserRepository } from "../repositories/user/users.repository.js";
import type { IStationRepository } from "../repositories/station/stations.repository.js";
import type { ApiKeyDTO, CreateApiKeyRequest } from "../types/types.js";
import type { ApiKey } from "../models/api_keys.model.js";

export class ApiKeyService {
    constructor(
        private readonly apiKeyRepository: IApiKeyRepository,
        private readonly userRepository: IUserRepository,
        private readonly stationRepository: IStationRepository
    ) {}

    private mapToDTO(apiKeyEntry: ApiKey, rawApiKey?: string): ApiKeyDTO {
        return {
            id: apiKeyEntry.id,
            keyHash: apiKeyEntry.keyHash,
            stationId: apiKeyEntry.stationId,
            userId: apiKeyEntry.userId,
            expiresAt: apiKeyEntry.expiresAt,
            revokedAt: apiKeyEntry.revokedAt,
            lastUsedAt: apiKeyEntry.lastUsedAt,
            ...(rawApiKey && { apiKey: rawApiKey }),
        };
    }

    public async create(ownerId: string): Promise<ApiKeyDTO> {
        try {
            const user = await this.userRepository.findById(ownerId);
            if (!user.active) {
                throw new Error("Inactive user cannot create an API key.");
            }
            const newApiKey = await this.apiKeyRepository.create(ownerId);
            return this.mapToDTO(newApiKey, newApiKey.apiKey);
        } catch (error) {
            throw error;
        }
    }

    public async getAll(): Promise<ApiKeyDTO[]> {
        try {
            const apiKeys = await this.apiKeyRepository.findAll();
            return apiKeys.map((apiKey) => this.mapToDTO(apiKey));
        } catch (error) {
            throw error;
        }
    }

    public async getById(id: string): Promise<ApiKeyDTO> {
        try {
            const apiKey = await this.apiKeyRepository.findById(id);
            return this.mapToDTO(apiKey);
        } catch (error) {
            throw error;
        }
    }

    public async getByApiKey(rawApiKey: string): Promise<ApiKeyDTO> {
        try {
            const apiKey = await this.apiKeyRepository.findByApiKey(rawApiKey);
            return this.mapToDTO(apiKey);
        } catch (error) {
            throw error;
        }
    }

    public async getByStationId(stationId: string): Promise<ApiKeyDTO[]> {
        try {
            const apiKeys = await this.apiKeyRepository.findByStationId(stationId);
            return apiKeys.map((apiKey) => this.mapToDTO(apiKey));
        } catch (error) {
            throw error;
        }
    }

    public async getByUserId(userId: string): Promise<ApiKeyDTO[]> {
        try {
            await this.userRepository.findById(userId);
            const apiKeys = await this.apiKeyRepository.findByUserId(userId);
            return apiKeys.map((apiKey) => this.mapToDTO(apiKey));
        } catch (error) {
            throw error;
        }
    }

    public async assign(ownerId: string, id: string, stationId: string): Promise<ApiKeyDTO> {
        try {
            const user = await this.userRepository.findById(ownerId);
            if (!user.active) {
                throw new Error("Inactive user cannot assign an API key.");
            }
            const apiKey = await this.apiKeyRepository.findById(id);
            if (apiKey.userId !== ownerId) {
                throw new Error("You are not allowed to edit this resource.");
            }
            if (apiKey.revokedAt) {
                throw new Error("Cannot assign a revoked API key.");
            }
            if (new Date(apiKey.expiresAt).getTime() <= Date.now()) {
                throw new Error("Cannot assign an expired API key.");
            }
            if (apiKey.stationId) {
                throw new Error("This API key is already assigned to a station.");
            }

            const station = await this.stationRepository.findById(stationId);
            if (station.ownerId !== ownerId) {
                throw new Error("You are not allowed to assign an API key to this station.");
            }
            if (!station.meshId) {
                throw new Error("Cannot activate a station without an assigned mesh.");
            }

            const apiKeyEntries = await this.apiKeyRepository.findByStationId(stationId);
            const anyActive = apiKeyEntries.some((entry) => !entry.revokedAt);
            if (anyActive) {
                throw new Error("Station already has an active API key.");
            }

            await this.stationRepository.update(ownerId, station.id, { active: true });
            return this.mapToDTO(await this.apiKeyRepository.update(ownerId, id, { stationId: stationId }));
        } catch (error) {
            throw error;
        }
    }

    public async revoke(ownerId: string, id: string): Promise<boolean> {
        try {
            await this.userRepository.findById(ownerId);
            const apiKey = await this.apiKeyRepository.findById(id);
            if (apiKey.userId !== ownerId) {
                throw new Error("You are not allowed to edit this resource.");
            }
            if (apiKey.revokedAt) {
                throw new Error("API key is already revoked.");
            }
            if (apiKey.stationId) {
                await this.stationRepository.update(ownerId, apiKey.stationId, { active: false });
            }
            return await this.apiKeyRepository.delete(ownerId, id);
        } catch (error) {
            throw error;
        }
    }
}
