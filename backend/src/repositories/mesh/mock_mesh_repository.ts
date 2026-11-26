import type {IMeshRepository, UpdateMesh} from "./mesh.repository.js";
import type { Mesh } from "../../models/mesh.model.js";
import type {CreateMeshRequest} from "../../types/types.js";

export class MockMeshRepository implements IMeshRepository {
    private static numOfMeshes = 0;

    constructor(private meshes: Mesh[] = []) {
        MockMeshRepository.numOfMeshes = Math.max(MockMeshRepository.numOfMeshes, meshes.length);
    }

    create(ownerId: string, data: CreateMeshRequest): Promise<Mesh> {
        MockMeshRepository.numOfMeshes++;
        const now = new Date();
        const mesh: Mesh = {
            id: MockMeshRepository.numOfMeshes.toString(),
            ...data,
            ownerId: ownerId,
            createdAt: now,
            updatedAt: now,
        };
        this.meshes.push(mesh);
        return Promise.resolve(mesh);
    }

    delete(ownerId: string | null, id: string): Promise<boolean> {
        const mesh: Mesh | undefined = this.meshes.find((m) => m.id === id);
        if (!mesh) {
            throw new Error("Mesh does not exists.");
        }
        if (ownerId !== null && mesh.ownerId !== ownerId) {
            throw new Error("You are not allowed to edit this resource.");
        }
        this.meshes.splice(this.meshes.indexOf(mesh), 1);
        return Promise.resolve(true);
    }

    findAll(): Promise<Mesh[]> {
        return Promise.resolve(this.meshes);
    }

    findById(id: string): Promise<Mesh> {
        const mesh = this.meshes.find((m) => m.id === id);
        if (!mesh) {
            throw new Error("Mesh does not exists.");
        }
        return Promise.resolve(mesh);
    }

    update(ownerId: string | null, id: string, data: UpdateMesh): Promise<Mesh> {
        const mesh = this.meshes.find((m) => m.id === id);
        if (!mesh) {
            throw new Error("Mesh does not exists.");
        }
        if (ownerId !== null && mesh.ownerId !== ownerId) {
            throw new Error("You are not allowed to edit this resource.");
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
