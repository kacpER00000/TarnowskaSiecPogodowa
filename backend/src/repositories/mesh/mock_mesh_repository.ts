import type { CreateMeshDTO, IMeshRepository, UpdateMeshDTO } from "./mesh.repository.js";
import type { Mesh } from "../../models/mesh.model.js";

export class MockMeshRepository implements IMeshRepository {
    private static numOfMeshes = 0;

    constructor(private meshes: Mesh[] = []) {
    }

    create(data: CreateMeshDTO): Promise<Mesh> {
        MockMeshRepository.numOfMeshes++;
        const now = new Date();
        const mesh: Mesh = {
            id: MockMeshRepository.numOfMeshes.toString(),
            ...data,
            createdAt: now,
            updatedAt: now,
        };
        this.meshes.push(mesh);
        return Promise.resolve(mesh);
    }

    delete(id: string): Promise<boolean> {
        const mesh: Mesh | undefined = this.meshes.find((m) => m.id === id);
        if (!mesh) {
            return Promise.resolve(false);
        }
        this.meshes.splice(this.meshes.indexOf(mesh), 1);
        return Promise.resolve(true);
    }

    findAll(): Promise<Mesh[]> {
        return Promise.resolve(this.meshes);
    }

    findById(id: string): Promise<Mesh | null> {
        const mesh = this.meshes.find((m) => m.id === id);
        if (!mesh) {
            return Promise.resolve(null);
        }
        return Promise.resolve(mesh);
    }

    update(id: string, data: UpdateMeshDTO): Promise<Mesh | null> {
        const mesh = this.meshes.find((m) => m.id === id);
        if (!mesh) {
            return Promise.resolve(null);
        }
        const updatedMesh: Mesh = {
            ...mesh,
            ...data,
            updatedAt: new Date(),
        };
        this.meshes = this.meshes.map((m) => updatedMesh.id === m.id ? updatedMesh : m);
        return Promise.resolve(updatedMesh);
    }
}
