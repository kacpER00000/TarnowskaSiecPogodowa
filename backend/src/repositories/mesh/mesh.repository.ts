import type { Mesh } from '../../models/mesh.model.js';

export type CreateMeshDTO = Omit<Mesh, 'id' | 'createdAt' | 'updatedAt'>;
export type UpdateMeshDTO = Partial<Omit<Mesh, 'id' | 'createdAt' | 'updatedAt'>>;

export interface IMeshRepository {
    findAll(): Promise<Mesh[]>;
    findById(id: string): Promise<Mesh | null>;
    create(data: CreateMeshDTO): Promise<Mesh>;
    update(id: string, data: UpdateMeshDTO): Promise<Mesh | null>;
    delete(id: string): Promise<boolean>;
}
