import type { MeshDTO } from "./meshes";
import type { UserDTO } from "./users";

export interface StationDTO {
    id: string;
    name: string;
    lat: number;
    lng: number;
    elevation: number;
    active: boolean;
    owner: UserDTO | null;
    mesh: MeshDTO | null;
    createdAt: string;
    updatedAt: string;
}

export interface GetStationsParams {
    ownerId?: string;
    meshId?: string;
    search?: string;
}

export interface AddStationRequest {
    name: string;
    lat: number;
    lng: number;
    elevation: number;
    meshId: string;
}

export interface UpdateStationRequest {
    name?: string;
    lat?: number;
    lng?: number;
    elevation?: number;
    meshId?: string | null;
}
