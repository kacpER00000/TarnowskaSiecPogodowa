import type { IStationRepository, UpdateStationRequest } from "../repositories/station/stations.repository.js";
import type { Station } from "../models/stations.model.js";
import type { AddStationRequest, StationDTO } from "../types/types.js";
import type { IUserRepository } from "../repositories/user/users.repository.js";
import type { IMeshRepository } from "../repositories/mesh/mesh.repository.js";

export class StationService {
    constructor(
        private readonly stationRepository: IStationRepository,
        private readonly userRepository: IUserRepository,
        private readonly meshRepository?: IMeshRepository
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
            await this.userRepository.findById(ownerId);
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
            const stations = await this.stationRepository.findByMeshId(meshId);
            return stations.map((station) => this.mapToDTO(station));
        } catch (error) {
            throw error;
        }
    }

    public async update(ownerId: string, id: string, updateStationRequest: UpdateStationRequest): Promise<StationDTO> {
        try {
            await this.userRepository.findById(ownerId);
            if (updateStationRequest.meshId && this.meshRepository) {
                await this.meshRepository.findById(updateStationRequest.meshId);
            }
            const updatedStation = await this.stationRepository.update(ownerId, id, updateStationRequest);
            return this.mapToDTO(updatedStation);
        } catch (error) {
            throw error;
        }
    }

    public async delete(ownerId: string, id: string): Promise<boolean> {
        try {
            await this.userRepository.findById(ownerId);
            return await this.stationRepository.delete(ownerId, id);
        } catch (error) {
            throw error;
        }
    }
}
