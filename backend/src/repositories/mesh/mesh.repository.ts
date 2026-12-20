import type { Mesh } from "../../models/mesh.model.js";
import type { CreateMeshRequest, UpdateMeshRequest } from "../../types/types.js";

export type UpdateMeshDTO = Partial<Omit<Mesh, "id" | "createdAt" | "updatedAt" | "owner">>;

export interface IMeshRepository {
    findAll(): Promise<Mesh[]>;
    findById(id: string): Promise<Mesh>;
    create(ownerId: string, data: CreateMeshRequest): Promise<Mesh>;
    update(ownerId: string | null, id: string, data: UpdateMeshRequest): Promise<Mesh>;
    delete(ownerId: string | null, id: string): Promise<boolean>;
}
