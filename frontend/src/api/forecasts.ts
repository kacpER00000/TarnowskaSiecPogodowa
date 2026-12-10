import { apiRequest, type ApiRequestOptions } from "./client";
import type {
    ForecastDTO,
    GetForecastsRangeParams,
} from "./types/forecasts";

const FORECASTS_BASE_PATH = "/api/forecasts";

type RequestOptions = Omit<ApiRequestOptions, "method" | "body">;

function formatDateParam(value: string | Date): string {
    return value instanceof Date ? value.toISOString() : value;
}

export function getLatestForecast(
    options?: RequestOptions
): Promise<ForecastDTO> {
    return apiRequest<ForecastDTO>(`${FORECASTS_BASE_PATH}/latest`, {
        ...options,
        method: "GET",
    });
}

export function getForecastsByDateRange(
    params: GetForecastsRangeParams,
    options?: RequestOptions
): Promise<ForecastDTO[]> {
    const query = new URLSearchParams();
    query.set("startDate", formatDateParam(params.startDate));
    if (params.endDate !== undefined) {
        query.set("endDate", formatDateParam(params.endDate));
    }

    return apiRequest<ForecastDTO[]>(
        `${FORECASTS_BASE_PATH}/range?${query.toString()}`,
        {
            ...options,
            method: "GET",
        }
    );
}

export const forecastsApi = {
    getLatestForecast,
    getForecastsByDateRange,
};
