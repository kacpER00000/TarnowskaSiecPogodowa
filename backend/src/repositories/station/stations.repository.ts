import type { Station } from '../../models/stations.model.js';

export type CreateStationDTO = Omit<Station, 'id' | 'createdAt' | 'updatedAt'>;
export type UpdateStationDTO = Partial<Omit<Station, 'id' | 'createdAt' | 'updatedAt'>>;

export interface IStationRepository {
    findAll(): Promise<Station[]>;
    findById(id: string): Promise<Station | null>;
    findByOwnerId(ownerId: string): Promise<Station[]>;
    findByMeshId(meshId: string): Promise<Station[]>;
    create(data: CreateStationDTO): Promise<Station>;
    update(id: string, data: UpdateStationDTO): Promise<Station | null>;
    delete(id: string): Promise<boolean>;
}
