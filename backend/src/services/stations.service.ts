import type { IStationRepository, UpdateStationRequest } from "../repositories/station/stations.repository.js";
import type { Station } from "../models/stations.model.js";
import type { AddStationRequest, StationDTO } from "../types/types.js";
import type { IUserRepository } from "../repositories/user/users.repository.js";
import type { IMeshRepository } from "../repositories/mesh/mesh.repository.js";
import type { IApiKeyRepository } from "../repositories/api_key/api_keys.repository.js";

export class StationService {
    constructor(
        private readonly stationRepository: IStationRepository,
        private readonly userRepository: IUserRepository,
        private readonly meshRepository?: IMeshRepository,
        private readonly apiKeyRepository?: IApiKeyRepository
    ) {}

    private mapToDTO(station: Station): StationDTO {
        return {
            id: station.id,
            name: station.name,
            lat: station.lat,
            lng: station.lng,
            elevation: station.elevation,
            active: station.active,
            ownerId: station.ownerId,
            meshId: station.meshId,
            createdAt: station.createdAt,
            updatedAt: station.updatedAt,
        };
    }

    public async create(ownerId: string, addStationRequest: AddStationRequest): Promise<StationDTO> {
        try {
            const user = await this.userRepository.findById(ownerId);
            if (!user.active) {
                throw new Error("Inactive user cannot create a station.");
            }
            if (this.meshRepository) {
                await this.meshRepository.findById(addStationRequest.meshId);
            }
            const station = await this.stationRepository.create(ownerId, addStationRequest);
            return this.mapToDTO(station);
        } catch (error) {
            throw error;
        }
    }

    public async getAll(): Promise<StationDTO[]> {
        try {
            const stations = await this.stationRepository.findAll();
            return stations.map((station) => this.mapToDTO(station));
        } catch (error) {
            throw error;
        }
    }

    public async getById(id: string): Promise<StationDTO> {
        try {
            const station = await this.stationRepository.findById(id);
            return this.mapToDTO(station);
        } catch (error) {
            throw error;
        }
    }

    public async getByOwnerId(ownerId: string): Promise<StationDTO[]> {
        try {
            await this.userRepository.findById(ownerId);
            const stations = await this.stationRepository.findByOwnerId(ownerId);
            return stations.map((station) => this.mapToDTO(station));
        } catch (error) {
            throw error;
        }
    }

    public async getByMeshId(meshId: string): Promise<StationDTO[]> {
        try {
            if (this.meshRepository) {
                await this.meshRepository.findById(meshId);
            }
            const stations = await this.stationRepository.findByMeshId(meshId);
            return stations.map((station) => this.mapToDTO(station));
        } catch (error) {
            throw error;
        }
    }

    public async update(ownerId: string, id: string, updateStationRequest: UpdateStationRequest): Promise<StationDTO> {
        try {
            const user = await this.userRepository.findById(ownerId);
            if (!user.active) {
                throw new Error("Inactive user cannot update a station.");
            }
            const existingStation = await this.stationRepository.findById(id);
            if (existingStation.ownerId !== ownerId) {
                throw new Error("You are not allowed to edit this resource.");
            }

            const dataToUpdate: UpdateStationRequest = { ...updateStationRequest };

            if (updateStationRequest.meshId && this.meshRepository) {
                await this.meshRepository.findById(updateStationRequest.meshId);
            }

            if (updateStationRequest.meshId === null) {
                dataToUpdate.active = false;
                if (this.apiKeyRepository) {
                    const stationKeys = await this.apiKeyRepository.findByStationId(id);
                    for (const key of stationKeys) {
                        if (!key.revokedAt) {
                            await this.apiKeyRepository.delete(key.userId, key.id);
                        }
                    }
                }
            }

            if (dataToUpdate.active === true) {
                const effectiveMeshId = dataToUpdate.meshId !== undefined ? dataToUpdate.meshId : existingStation.meshId;
                if (!effectiveMeshId) {
                    throw new Error("Cannot activate a station without an assigned mesh.");
                }
                if (this.apiKeyRepository) {
                    const stationKeys = await this.apiKeyRepository.findByStationId(id);
                    const hasActiveKey = stationKeys.some(
                        (key) => !key.revokedAt && new Date(key.expiresAt).getTime() > Date.now()
                    );
                    if (!hasActiveKey) {
                        throw new Error("Cannot activate a station without an active API key.");
                    }
                }
            }

            const updatedStation = await this.stationRepository.update(ownerId, id, dataToUpdate);
            return this.mapToDTO(updatedStation);
        } catch (error) {
            throw error;
        }
    }

    // Soft delete stacji (zachowujemy rekord dla historii readings, ale dezaktywujemy stację i unieważniamy jej klucze API)
    public async delete(ownerId: string, id: string): Promise<boolean> {
        try {
            await this.userRepository.findById(ownerId);
            const station = await this.stationRepository.findById(id);
            if (station.ownerId !== ownerId) {
                throw new Error("You are not allowed to edit this resource.");
            }

            if (this.apiKeyRepository) {
                const stationKeys = await this.apiKeyRepository.findByStationId(id);
                for (const key of stationKeys) {
                    if (!key.revokedAt) {
                        await this.apiKeyRepository.delete(key.userId, key.id);
                    }
                }
            }

            return await this.stationRepository.delete(ownerId, id);
        } catch (error) {
            throw error;
        }
    }
}
