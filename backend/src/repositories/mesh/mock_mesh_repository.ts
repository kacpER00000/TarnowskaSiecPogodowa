import type { IMeshRepository, UpdateMeshDTO } from "./mesh.repository.js";
import type { Mesh } from "../../models/mesh.model.js";
import type { PublicUser } from "../../models/users.model.js";
import type { CreateMeshRequest } from "../../types/types.js";
import type { IUserRepository } from "../user/users.repository.js";

export class MockMeshRepository implements IMeshRepository {
    private static lastId = 0;

    constructor(
        private meshes: Mesh[] = [],
        private readonly userRepository?: IUserRepository
    ) {
        MockMeshRepository.lastId = Math.max(MockMeshRepository.lastId, meshes.length);
    }

    private async populateMesh(mesh: Mesh): Promise<Mesh> {
        let owner: PublicUser | null = null;
        if (mesh.ownerId && this.userRepository) {
            try {
                const user = await this.userRepository.findById(mesh.ownerId);
                owner = {
                    id: user.id,
                    email: user.email,
                    login: user.login,
                    birthdate: user.birthdate,
                    role: user.role,
                    active: user.active,
                };
            } catch {
                owner = null;
            }
        }
        return { ...mesh, owner };
    }

    public async create(ownerId: string, data: CreateMeshRequest): Promise<Mesh> {
        MockMeshRepository.lastId++;
        const now = new Date();
        const mesh: Mesh = {
            id: MockMeshRepository.lastId.toString(),
            ...data,
            ownerId,
            createdAt: now,
            updatedAt: now,
        };
        this.meshes.push(mesh);
        return this.populateMesh(mesh);
    }

    public delete(ownerId: string | null, id: string): Promise<boolean> {
        const mesh = this.meshes.find((item) => item.id === id);
        if (!mesh) {
            throw new Error("Sieć mesh nie istnieje.");
        }
        if (ownerId !== null && mesh.ownerId !== ownerId) {
            throw new Error("Brak uprawnień do edycji tego zasobu.");
        }
        this.meshes.splice(this.meshes.indexOf(mesh), 1);
        return Promise.resolve(true);
    }

    public async findAll(): Promise<Mesh[]> {
        return Promise.all(this.meshes.map((mesh) => this.populateMesh(mesh)));
    }

    public async findById(id: string): Promise<Mesh> {
        const mesh = this.meshes.find((item) => item.id === id);
        if (!mesh) {
            throw new Error("Sieć mesh nie istnieje.");
        }
        return this.populateMesh(mesh);
    }

    public async update(ownerId: string | null, id: string, data: UpdateMeshDTO): Promise<Mesh> {
        const mesh = this.meshes.find((item) => item.id === id);
        if (!mesh) {
            throw new Error("Sieć mesh nie istnieje.");
        }
        if (ownerId !== null && mesh.ownerId !== ownerId) {
            throw new Error("Brak uprawnień do edycji tego zasobu.");
        }
        const updatedMesh: Mesh = {
            ...mesh,
            ...data,
            updatedAt: new Date(),
        };
        this.meshes = this.meshes.map((item) => (updatedMesh.id === item.id ? updatedMesh : item));
        return this.populateMesh(updatedMesh);
    }
}
