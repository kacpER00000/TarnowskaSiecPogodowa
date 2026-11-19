import type { IMeshRepository } from "../repositories/mesh/mesh.repository.js";
import type { IUserRepository } from "../repositories/user/users.repository.js";
import type { CreateMeshRequest, MeshDTO, UpdateMeshRequest } from "../types/types.js";

export class MeshService {
    constructor(
        private readonly meshRepository: IMeshRepository,
        private readonly userRepository: IUserRepository
    ) {}

    public async create(ownerId: string, createMeshRequest: CreateMeshRequest): Promise<MeshDTO> {
        try {
            await this.userRepository.findById(ownerId);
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
            await this.userRepository.findById(ownerId);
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
            return await this.meshRepository.delete(ownerId, id);
        } catch (error) {
            throw error;
        }
    }
}
