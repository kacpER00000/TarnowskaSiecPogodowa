import type { Station } from '../../models/stations.model.js';
import type {AddStationRequest} from "../../types/types.js";

export type UpdateStationRequest = Partial<Omit<Station, 'id' | 'createdAt' | 'updatedAt' | 'owner' | 'mesh'>>;

export interface IStationRepository {
    findAll(): Promise<Station[]>;
    findById(id: string): Promise<Station>;
    findByOwnerId(ownerId: string): Promise<Station[]>;
    findByMeshId(meshId: string): Promise<Station[]>;
    create(ownerId: string, data: AddStationRequest): Promise<Station>;
    update(ownerId: string | null, id: string, data: UpdateStationRequest): Promise<Station>;
    delete(ownerId: string | null, id: string): Promise<boolean>;
}
