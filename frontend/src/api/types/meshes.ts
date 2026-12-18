import type { UserDTO } from "./users";

export interface MeshDTO {
    id: string;
    name: string;
    description: string;
    owner: UserDTO | null;
}

export interface MeshListDTO {
    meshes: MeshDTO[];
    page: number;
    pageCount: number;
    last: boolean;
}

export interface GetMeshesParams {
    ownerId?: string;
    search?: string;
}

export interface GetMeshesPaginatedParams extends GetMeshesParams {
    page?: number;
}

export interface CreateMeshRequest {
    name: string;
    description: string;
}

export interface UpdateMeshRequest {
    name: string;
    description: string;
}
