import type { UserDTO } from "./users";

export interface MeshDTO {
    id: string;
    name: string;
    description: string;
    owner: UserDTO | null;
}

export interface GetMeshesParams {
    search?: string;
}

export interface CreateMeshRequest {
    name: string;
    description: string;
}

export interface UpdateMeshRequest {
    name: string;
    description: string;
}
