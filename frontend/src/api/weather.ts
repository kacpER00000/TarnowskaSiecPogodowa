import { apiRequest, type ApiRequestOptions } from "./client";
import type { WeatherDTO } from "./types/weather";

const WEATHER_BASE_PATH = "/api/weather";

type RequestOptions = Omit<ApiRequestOptions, "method" | "body">;

export function getLatestWeather(
    options?: RequestOptions
): Promise<WeatherDTO> {
    return apiRequest<WeatherDTO>(`${WEATHER_BASE_PATH}/latest`, {
        ...options,
        method: "GET",
    });
}

export function addCurrentWeather(
    options?: RequestOptions
): Promise<WeatherDTO> {
    return apiRequest<WeatherDTO>(WEATHER_BASE_PATH, {
        ...options,
        method: "POST",
    });
}

export const weatherApi = {
    getLatestWeather,
    addCurrentWeather,
};
