import type { IMeshRepository } from "../repositories/mesh/mesh.repository.js";
import type { IUserRepository } from "../repositories/user/users.repository.js";
import type { IStationRepository } from "../repositories/station/stations.repository.js";
import type { IApiKeyRepository } from "../repositories/api_key/api_keys.repository.js";
import type { CreateMeshRequest, MeshDTO, UpdateMeshRequest } from "../types/types.js";

export class MeshService {
    constructor(
        private readonly meshRepository: IMeshRepository,
        private readonly userRepository: IUserRepository,
        private readonly stationRepository?: IStationRepository,
        private readonly apiKeyRepository?: IApiKeyRepository
    ) {}

    public async create(ownerId: string, createMeshRequest: CreateMeshRequest): Promise<MeshDTO> {
        try {
            const user = await this.userRepository.findById(ownerId);
            if (!user.active) {
                throw new Error("Inactive user cannot create a mesh.");
            }
            const newMesh = await this.meshRepository.create(ownerId, createMeshRequest);
            return {
                id: newMesh.id,
                name: newMesh.name,
                description: newMesh.description,
                ownerId: newMesh.ownerId,
            };
        } catch (error) {
            throw error;
        }
    }

    public async getAll(): Promise<MeshDTO[]> {
        try {
            const meshes = await this.meshRepository.findAll();
            return meshes.map((mesh) => ({
                id: mesh.id,
                name: mesh.name,
                description: mesh.description,
                ownerId: mesh.ownerId,
            }));
        } catch (error) {
            throw error;
        }
    }

    public async getById(id: string): Promise<MeshDTO> {
        try {
            const mesh = await this.meshRepository.findById(id);
            return {
                id: mesh.id,
                name: mesh.name,
                description: mesh.description,
                ownerId: mesh.ownerId,
            };
        } catch (error) {
            throw error;
        }
    }

    public async update(ownerId: string, id: string, updateMeshRequest: UpdateMeshRequest): Promise<MeshDTO> {
        try {
            const user = await this.userRepository.findById(ownerId);
            if (!user.active) {
                throw new Error("Inactive user cannot update a mesh.");
            }
            const updatedMesh = await this.meshRepository.update(ownerId, id, updateMeshRequest);
            return {
                id: updatedMesh.id,
                name: updatedMesh.name,
                description: updatedMesh.description,
                ownerId: updatedMesh.ownerId,
            };
        } catch (error) {
            throw error;
        }
    }

    public async delete(ownerId: string, id: string): Promise<boolean> {
        try {
            await this.userRepository.findById(ownerId);
            const mesh = await this.meshRepository.findById(id);
            if (mesh.ownerId !== ownerId) {
                throw new Error("You are not allowed to edit this resource.");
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

            return await this.meshRepository.delete(ownerId, id);
        } catch (error) {
            throw error;
        }
    }
}
