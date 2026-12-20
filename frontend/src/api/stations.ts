import { apiRequest, type ApiRequestOptions } from "./client";
import type {
    AddStationRequest,
    GetStationsPaginatedParams,
    GetStationsParams,
    StationDTO,
    StationListDTO,
    UpdateStationRequest,
} from "./types/stations";

const STATIONS_BASE_PATH = "/api/stations";

type RequestOptions = Omit<ApiRequestOptions, "method" | "body">;

export function getStations(
    params?: GetStationsParams,
    options?: RequestOptions
): Promise<StationDTO[]> {
    const query = new URLSearchParams();
    if (params?.ownerId !== undefined) {
        query.set("ownerId", params.ownerId);
    }
    if (params?.meshId !== undefined) {
        query.set("meshId", params.meshId);
    }
    if (params?.search) {
        query.set("search", params.search);
    }
    const queryString = query.toString();
    const path = queryString
        ? `${STATIONS_BASE_PATH}?${queryString}`
        : STATIONS_BASE_PATH;

    return apiRequest<StationDTO[]>(path, {
        ...options,
        method: "GET",
    });
}

export function getStationsPaginated(
    params?: GetStationsPaginatedParams,
    options?: RequestOptions
): Promise<StationListDTO> {
    const query = new URLSearchParams();
    query.set("page", String(params?.page ?? 1));
    if (params?.ownerId !== undefined) {
        query.set("ownerId", params.ownerId);
    }
    if (params?.meshId !== undefined) {
        query.set("meshId", params.meshId);
    }
    if (params?.search) {
        query.set("search", params.search);
    }

    return apiRequest<StationListDTO>(`${STATIONS_BASE_PATH}?${query.toString()}`, {
        ...options,
        method: "GET",
    });
}

export function getStationById(
    id: string,
    options?: RequestOptions
): Promise<StationDTO> {
    return apiRequest<StationDTO>(
        `${STATIONS_BASE_PATH}/${encodeURIComponent(id)}`,
        {
            ...options,
            method: "GET",
        }
    );
}

export function createStation(
    payload: AddStationRequest,
    options?: RequestOptions
): Promise<StationDTO> {
    return apiRequest<StationDTO>(STATIONS_BASE_PATH, {
        ...options,
        method: "POST",
        body: payload,
    });
}

export function updateStation(
    id: string,
    payload: UpdateStationRequest,
    options?: RequestOptions
): Promise<StationDTO> {
    return apiRequest<StationDTO>(
        `${STATIONS_BASE_PATH}/${encodeURIComponent(id)}`,
        {
            ...options,
            method: "PUT",
            body: payload,
        }
    );
}

export function deleteStation(
    id: string,
    options?: RequestOptions
): Promise<void> {
    return apiRequest<void>(
        `${STATIONS_BASE_PATH}/${encodeURIComponent(id)}`,
        {
            ...options,
            method: "DELETE",
        }
    );
}

export const stationsApi = {
    getStations,
    getStationsPaginated,
    getStationById,
    createStation,
    updateStation,
    deleteStation,
};
