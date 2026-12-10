import type { IMeshRepository } from "../repositories/mesh/mesh.repository.js";
import type { IUserRepository } from "../repositories/user/users.repository.js";
import type { IStationRepository } from "../repositories/station/stations.repository.js";
import type { IApiKeyRepository } from "../repositories/api_key/api_keys.repository.js";
import type { CreateMeshRequest, JwtPayload, MeshDTO, UpdateMeshRequest, UserDTO } from "../types/types.js";
import type { Mesh } from "../models/mesh.model.js";
import { format } from "date-fns";

export class MeshService {
    constructor(
        private readonly meshRepository: IMeshRepository,
        private readonly userRepository: IUserRepository,
        private readonly stationRepository?: IStationRepository,
        private readonly apiKeyRepository?: IApiKeyRepository
    ) {}

    private async mapToDTO(mesh: Mesh): Promise<MeshDTO> {
        let owner: UserDTO | null = null;
        if (mesh.owner !== undefined) {
            if (mesh.owner) {
                owner = {
                    userId: mesh.owner.id,
                    email: mesh.owner.email,
                    login: mesh.owner.login,
                    birthdate: format(new Date(mesh.owner.birthdate), "dd-MM-yyyy"),
                    role: mesh.owner.role,
                };
            }
        } else if (mesh.ownerId) {
            try {
                const user = await this.userRepository.findById(mesh.ownerId);
                owner = {
                    userId: user.id,
                    email: user.email,
                    login: user.login,
                    birthdate: format(new Date(user.birthdate), "dd-MM-yyyy"),
                    role: user.role,
                };
            } catch {
                owner = null;
            }
        }

        return {
            id: mesh.id,
            name: mesh.name,
            description: mesh.description,
            owner,
        };
    }

    public async create(ownerId: string, createMeshRequest: CreateMeshRequest): Promise<MeshDTO> {
        try {
            const user = await this.userRepository.findById(ownerId);
            if (!user.active) {
                throw new Error("Nieaktywny użytkownik nie może utworzyć sieci mesh.");
            }
            const newMesh = await this.meshRepository.create(ownerId, createMeshRequest);
            return await this.mapToDTO(newMesh);
        } catch (error) {
            throw error;
        }
    }

    public async getAll(search?: string): Promise<MeshDTO[]> {
        try {
            const meshes = await this.meshRepository.findAll();
            const dtos = await Promise.all(meshes.map((mesh) => this.mapToDTO(mesh)));
            const normalizedSearch = search?.trim().toLowerCase();
            if (!normalizedSearch) {
                return dtos;
            }
            return dtos.filter(
                (mesh) =>
                    mesh.name.toLowerCase().includes(normalizedSearch) ||
                    mesh.description.toLowerCase().includes(normalizedSearch) ||
                    (mesh.owner?.login.toLowerCase().includes(normalizedSearch) ?? false)
            );
        } catch (error) {
            throw error;
        }
    }

    public async getById(id: string): Promise<MeshDTO> {
        try {
            const mesh = await this.meshRepository.findById(id);
            return await this.mapToDTO(mesh);
        } catch (error) {
            throw error;
        }
    }

    public async update(id: string, accessToken: JwtPayload, updateMeshRequest: UpdateMeshRequest): Promise<MeshDTO> {
        try {
            const user = await this.userRepository.findById(accessToken.userId);
            if (!user.active) {
                throw new Error("Nieaktywny użytkownik nie może zaktualizować sieci mesh.");
            }
            const mesh = await this.meshRepository.findById(id);
            if (mesh.ownerId !== accessToken.userId && accessToken.role !== "admin") {
                throw new Error("Brak uprawnień do edycji tego zasobu.");
            }

            const updatedMesh = await this.meshRepository.update(mesh.ownerId, id, updateMeshRequest);
            return await this.mapToDTO(updatedMesh);
        } catch (error) {
            throw error;
        }
    }

    public async deleteStationsFromMesh(meshId: string, accessToken: JwtPayload, stationsId: string[]): Promise<void> {
        try{
            const user = await this.userRepository.findById(accessToken.userId);
            if (!user.active) {
                throw new Error("Nieaktywny użytkownik nie może zaktualizować sieci mesh.");
            }
            const mesh = await this.meshRepository.findById(meshId);
            if (mesh.ownerId !== accessToken.userId && accessToken.role !== "admin") {
                throw new Error("Brak uprawnień do edycji tego zasobu.");
            }
            const stations = await this.stationRepository?.findByMeshId(meshId);
            if (stations === undefined) {
                return;
            }
            const filteredStations = stations.filter((s) => stationsId.includes(s.id));
            for (const station of filteredStations) {
                await this.stationRepository?.update(station.ownerId, station.id, { meshId: null, active: false });
                if (this.apiKeyRepository) {
                    const stationKeys = await this.apiKeyRepository.findByStationId(station.id);
                    for (const key of stationKeys) {
                        if (!key.revokedAt) {
                            await this.apiKeyRepository.delete(key.userId, key.id);
                        }
                    }
                }
            }
        } catch (error) {
            throw error;
        }
    }

    public async delete(id: string, accessToken: JwtPayload): Promise<boolean> {
        try {
            const user = await this.userRepository.findById(accessToken.userId);
            if (!user.active) {
                throw new Error("Nieaktywny użytkownik nie może usunąć sieci mesh.");
            }
            const mesh = await this.meshRepository.findById(id);
            if (mesh.ownerId !== accessToken.userId && accessToken.role !== "admin") {
                throw new Error("Brak uprawnień do edycji tego zasobu.");
            }

            if (this.stationRepository) {
                const stationsInMesh = await this.stationRepository.findByMeshId(id);
                for (const station of stationsInMesh) {
                    await this.stationRepository.update(station.ownerId, station.id, {
                        active: false,
                        meshId: null,
                    });
                    if (this.apiKeyRepository) {
                        const stationKeys = await this.apiKeyRepository.findByStationId(station.id);
                        for (const key of stationKeys) {
                            if (!key.revokedAt) {
                                await this.apiKeyRepository.delete(key.userId, key.id);
                            }
                        }
                    }
                }
            }

            return await this.meshRepository.delete(mesh.ownerId, id);
        } catch (error) {
            throw error;
        }
    }
}
