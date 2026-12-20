import type { IMeshRepository, UpdateMeshDTO } from "./mesh.repository.js";
import type { Mesh } from "../../models/mesh.model.js";
import type { CreateMeshRequest } from "../../types/types.js";

export class MockMeshRepository implements IMeshRepository {
    private static lastId = 0;

    constructor(private meshes: Mesh[] = []) {
        MockMeshRepository.lastId = Math.max(MockMeshRepository.lastId, meshes.length);
    }

    public create(ownerId: string, data: CreateMeshRequest): Promise<Mesh> {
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
        return Promise.resolve(mesh);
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

    public findAll(): Promise<Mesh[]> {
        return Promise.resolve(this.meshes);
    }

    public findById(id: string): Promise<Mesh> {
        const mesh = this.meshes.find((item) => item.id === id);
        if (!mesh) {
            throw new Error("Sieć mesh nie istnieje.");
        }
        return Promise.resolve(mesh);
    }

    public update(ownerId: string | null, id: string, data: UpdateMeshDTO): Promise<Mesh> {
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
        return Promise.resolve(updatedMesh);
    }
}
