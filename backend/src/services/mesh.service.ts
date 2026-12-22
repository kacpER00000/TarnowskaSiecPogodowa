import { weatherStationsActive } from "../metrics/index.js";
import type { IMeshRepository } from "../repositories/mesh/mesh.repository.js";
import type { IUserRepository } from "../repositories/user/users.repository.js";
import type { IStationRepository } from "../repositories/station/stations.repository.js";
import type { IApiKeyRepository } from "../repositories/api_key/api_keys.repository.js";
import type { CreateMeshRequest, JwtPayload, MeshDTO, MeshListDTO, UpdateMeshRequest, UserDTO } from "../types/types.js";
import type { Mesh } from "../models/mesh.model.js";
import { format } from "date-fns";

export class MeshService {
    private readonly PAGE_SIZE = 10;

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
                    active: mesh.owner.active,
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
                    active: user.active,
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
        const user = await this.userRepository.findById(ownerId);
        if (!user.active) {
            throw new Error("Nieaktywny użytkownik nie może utworzyć sieci mesh.");
        }
        const newMesh = await this.meshRepository.create(ownerId, createMeshRequest);
        return await this.mapToDTO(newMesh);
    }

    public async getAll(search?: string, ownerId?: string): Promise<MeshDTO[]> {
        const meshes = await this.meshRepository.findAll();
        const meshDTOs = await Promise.all(meshes.map((mesh) => this.mapToDTO(mesh)));
        const ownerFiltered = ownerId ? meshDTOs.filter((mesh) => mesh.owner?.userId === ownerId) : meshDTOs;
        const normalizedSearch = search?.trim().toLowerCase();
        if (!normalizedSearch) {
            return ownerFiltered;
        }
        return ownerFiltered.filter(
            (mesh) =>
                mesh.name.toLowerCase().includes(normalizedSearch) ||
                mesh.description.toLowerCase().includes(normalizedSearch) ||
                (mesh.owner?.login.toLowerCase().includes(normalizedSearch) ?? false)
        );
    }

    public async getAllPaginated(page: number, search?: string, ownerId?: string): Promise<MeshListDTO> {
        const filteredMeshes = await this.getAll(search, ownerId);
        const totalLength = filteredMeshes.length;
        const pageCount = Math.ceil(totalLength / this.PAGE_SIZE);
        const skipCount = (page - 1) * this.PAGE_SIZE;

        const paginatedMeshes = [...filteredMeshes].reverse().slice(skipCount, skipCount + this.PAGE_SIZE);

        return {
            meshes: paginatedMeshes,
            page,
            pageCount,
            last: page >= pageCount,
        };
    }

    public async getById(id: string): Promise<MeshDTO> {
        const mesh = await this.meshRepository.findById(id);
        return await this.mapToDTO(mesh);
    }

    public async update(id: string, accessToken: JwtPayload, updateMeshRequest: UpdateMeshRequest): Promise<MeshDTO> {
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
    }

    public async deleteStationsFromMesh(meshId: string, accessToken: JwtPayload, stationIds: string[]): Promise<void> {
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
        const stationsToDetach = stations.filter((station) => stationIds.includes(station.id));
        for (const station of stationsToDetach) {
            await this.stationRepository?.update(station.ownerId, station.id, { meshId: null, active: false });
            if (station.active) {
                weatherStationsActive.dec();
            }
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

    public async delete(id: string, accessToken: JwtPayload): Promise<boolean> {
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
                if (station.active) {
                    weatherStationsActive.dec();
                }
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
    }
}
