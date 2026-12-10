import { apiRequest, type ApiRequestOptions } from "./client";
import type {
    AddReadingRequest,
    ChartDataPointDTO,
    GetLatestReadingsParams,
    GetReadingsRangeParams,
    ReadingDTO,
} from "./types/readings";

const READINGS_BASE_PATH = "/api/readings";

type RequestOptions = Omit<ApiRequestOptions, "method" | "body">;

function formatDateParam(value: string | Date): string {
    return value instanceof Date ? value.toISOString() : value;
}

export function getReadingsByStationId(
    stationId: string,
    options?: RequestOptions
): Promise<ReadingDTO[]> {
    return apiRequest<ReadingDTO[]>(
        `${READINGS_BASE_PATH}/station/${encodeURIComponent(stationId)}`,
        {
            ...options,
            method: "GET",
        }
    );
}

export function getLatestReadingsByStationId(
    stationId: string,
    params?: GetLatestReadingsParams,
    options?: RequestOptions
): Promise<ReadingDTO[]> {
    const query = new URLSearchParams();
    if (params?.hours !== undefined) {
        query.set("hours", String(params.hours));
    }
    const queryString = query.toString();
    const basePath = `${READINGS_BASE_PATH}/station/${encodeURIComponent(stationId)}/latest`;
    const path = queryString ? `${basePath}?${queryString}` : basePath;

    return apiRequest<ReadingDTO[]>(path, {
        ...options,
        method: "GET",
    });
}

export function getLatestReadingByStationId(
    stationId: string,
    options?: RequestOptions
): Promise<ReadingDTO> {
    return apiRequest<ReadingDTO>(
        `${READINGS_BASE_PATH}/station/${encodeURIComponent(stationId)}/latest-reading`,
        {
            ...options,
            method: "GET",
        }
    );
}

export function getReadingsByDateRange(
    stationId: string,
    params: GetReadingsRangeParams,
    options?: RequestOptions
): Promise<ChartDataPointDTO[]> {
    const query = new URLSearchParams();
    query.set("metricType", params.metricType);
    query.set("startDate", formatDateParam(params.startDate));
    if (params.endDate !== undefined) {
        query.set("endDate", formatDateParam(params.endDate));
    }

    return apiRequest<ChartDataPointDTO[]>(
        `${READINGS_BASE_PATH}/station/${encodeURIComponent(stationId)}/range?${query.toString()}`,
        {
            ...options,
            method: "GET",
        }
    );
}

export function createReading(
    apiKey: string,
    payload: AddReadingRequest,
    options?: RequestOptions
): Promise<ReadingDTO> {
    const headers = new Headers(options?.headers);
    headers.set("x-api-key", apiKey);

    return apiRequest<ReadingDTO>(READINGS_BASE_PATH, {
        ...options,
        headers,
        method: "POST",
        body: payload,
    });
}

export const readingsApi = {
    getReadingsByStationId,
    getLatestReadingsByStationId,
    getLatestReadingByStationId,
    getReadingsByDateRange,
    createReading,
};
