import { apiRequest, type ApiRequestOptions } from "./client";
import type {
    CreateMeshRequest,
    GetMeshesPaginatedParams,
    GetMeshesParams,
    MeshDTO,
    MeshListDTO,
    UpdateMeshRequest,
} from "./types/meshes";

const MESHES_BASE_PATH = "/api/meshes";

type RequestOptions = Omit<ApiRequestOptions, "method" | "body">;

export function getMeshes(
    params?: GetMeshesParams,
    options?: RequestOptions
): Promise<MeshDTO[]> {
    const query = new URLSearchParams();
    if (params?.ownerId !== undefined) {
        query.set("ownerId", params.ownerId);
    }
    if (params?.search) {
        query.set("search", params.search);
    }
    const queryString = query.toString();
    const path = queryString
        ? `${MESHES_BASE_PATH}?${queryString}`
        : MESHES_BASE_PATH;

    return apiRequest<MeshDTO[]>(path, {
        ...options,
        method: "GET",
    });
}

export function getMeshesPaginated(
    params?: GetMeshesPaginatedParams,
    options?: RequestOptions
): Promise<MeshListDTO> {
    const query = new URLSearchParams();
    query.set("page", String(params?.page ?? 1));
    if (params?.ownerId !== undefined) {
        query.set("ownerId", params.ownerId);
    }
    if (params?.search) {
        query.set("search", params.search);
    }

    return apiRequest<MeshListDTO>(`${MESHES_BASE_PATH}?${query.toString()}`, {
        ...options,
        method: "GET",
    });
}

export function getMeshById(
    id: string,
    options?: RequestOptions
): Promise<MeshDTO> {
    return apiRequest<MeshDTO>(`${MESHES_BASE_PATH}/${encodeURIComponent(id)}`, {
        ...options,
        method: "GET",
    });
}

export function createMesh(
    payload: CreateMeshRequest,
    options?: RequestOptions
): Promise<MeshDTO> {
    return apiRequest<MeshDTO>(MESHES_BASE_PATH, {
        ...options,
        method: "POST",
        body: payload,
    });
}

export function updateMesh(
    id: string,
    payload: UpdateMeshRequest,
    options?: RequestOptions
): Promise<MeshDTO> {
    return apiRequest<MeshDTO>(`${MESHES_BASE_PATH}/${encodeURIComponent(id)}`, {
        ...options,
        method: "PUT",
        body: payload,
    });
}

export function deleteMesh(
    id: string,
    options?: RequestOptions
): Promise<void> {
    return apiRequest<void>(`${MESHES_BASE_PATH}/${encodeURIComponent(id)}`, {
        ...options,
        method: "DELETE",
    });
}

export function deleteStationsFromMesh(
    id: string,
    stationIds: string[],
    options?: RequestOptions
): Promise<void> {
    const query = new URLSearchParams();
    for (const stationId of stationIds) {
        query.append("stationIds", stationId);
    }

    return apiRequest<void>(
        `${MESHES_BASE_PATH}/${encodeURIComponent(id)}/stations?${query.toString()}`,
        {
            ...options,
            method: "DELETE",
        }
    );
}

export const meshesApi = {
    getMeshes,
    getMeshesPaginated,
    getMeshById,
    createMesh,
    updateMesh,
    deleteMesh,
    deleteStationsFromMesh,
};
