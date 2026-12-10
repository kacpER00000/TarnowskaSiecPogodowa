import type { IApiKeyRepository } from "../repositories/api_key/api_keys.repository.js";
import type { IUserRepository } from "../repositories/user/users.repository.js";
import type { IStationRepository } from "../repositories/station/stations.repository.js";
import type { ApiKeyDTO, JwtPayload } from "../types/types.js";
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
                throw new Error("Nieaktywny użytkownik nie może utworzyć klucza API.");
            }
            const newApiKey = await this.apiKeyRepository.create(ownerId);
            return this.mapToDTO(newApiKey, newApiKey.apiKey);
        } catch (error) {
            throw error;
        }
    }

    public async getAll(accessToken?: JwtPayload): Promise<ApiKeyDTO[]> {
        try {
            if (accessToken && accessToken.role !== "admin") {
                throw new Error("Brak uprawnień do wyświetlenia tego zasobu.");
            }
            const apiKeys = await this.apiKeyRepository.findAll();
            return apiKeys.map((apiKey) => this.mapToDTO(apiKey));
        } catch (error) {
            throw error;
        }
    }

    public async getById(id: string, accessToken: JwtPayload): Promise<ApiKeyDTO> {
        try {
            const apiKey = await this.apiKeyRepository.findById(id);
            if (apiKey.userId !== accessToken.userId && accessToken.role !== "admin") {
                throw new Error("Brak uprawnień do wyświetlenia tego zasobu.");
            }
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

    public async markAsUsed(ownerId: string, id: string): Promise<void> {
        try {
            await this.apiKeyRepository.update(ownerId, id, { lastUsedAt: new Date() });
        } catch (error) {
            throw error;
        }
    }

    public async getByStationId(stationId: string, accessToken: JwtPayload): Promise<ApiKeyDTO[]> {
        try {
            if (accessToken.role !== "admin") {
                throw new Error("Brak uprawnień do wyświetlenia tego zasobu.");
            }
            const apiKeys = await this.apiKeyRepository.findByStationId(stationId);
            return apiKeys.map((apiKey) => this.mapToDTO(apiKey));
        } catch (error) {
            throw error;
        }
    }

    public async getByUserId(userId: string, accessToken: JwtPayload): Promise<ApiKeyDTO[]> {
        try {
            if (accessToken.role !== "admin" && userId !== accessToken.userId) {
                throw new Error("Brak uprawnień do wyświetlenia tego zasobu.");
            }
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
                throw new Error("Nieaktywny użytkownik nie może przypisać klucza API.");
            }
            const apiKey = await this.apiKeyRepository.findById(id);
            if (apiKey.userId !== ownerId) {
                throw new Error("Brak uprawnień do edycji tego zasobu.");
            }
            if (apiKey.revokedAt) {
                throw new Error("Nie można przypisać unieważnionego klucza API.");
            }
            if (new Date(apiKey.expiresAt).getTime() <= Date.now()) {
                throw new Error("Nie można przypisać wygasłego klucza API.");
            }
            if (apiKey.stationId) {
                throw new Error("Ten klucz API już jest przypisany do stacji.");
            }

            const station = await this.stationRepository.findById(stationId);
            if (station.ownerId !== ownerId) {
                throw new Error("Brak uprawnień do przypisania klucza API do tej stacji.");
            }
            if (!station.meshId) {
                throw new Error("Nie można aktywować stacji bez przypisanej sieci mesh.");
            }

            const apiKeyEntries = await this.apiKeyRepository.findByStationId(stationId);
            const anyActive = apiKeyEntries.some((entry) => !entry.revokedAt);
            if (anyActive) {
                throw new Error("Stacja już ma aktywny klucz API.");
            }

            await this.stationRepository.update(ownerId, station.id, { active: true });
            return this.mapToDTO(await this.apiKeyRepository.update(ownerId, id, { stationId: stationId }));
        } catch (error) {
            throw error;
        }
    }

    public async revoke(id: string, accessToken: JwtPayload): Promise<boolean> {
        try {
            const apiKey = await this.apiKeyRepository.findById(id);
            const isAdmin = accessToken.role === "admin";

            if (apiKey.userId !== accessToken.userId && !isAdmin) {
                throw new Error("Brak uprawnień do edycji tego zasobu.");
            }
            if (apiKey.revokedAt) {
                throw new Error("Klucz API już jest unieważniony.");
            }
            if (apiKey.stationId) {
                await this.stationRepository.update(apiKey.userId, apiKey.stationId, { active: false });
            }
            return await this.apiKeyRepository.delete(apiKey.userId, id);
        } catch (error) {
            throw error;
        }
    }
}
