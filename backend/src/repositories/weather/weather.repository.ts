import type { Weather } from "../../models/weather.model.js";

export type CreateWeatherData = Omit<Weather, "id" | "createdAt">;

export interface IWeatherRepository {
    create(data: CreateWeatherData): Promise<Weather>;
    getLatest(): Promise<Weather | null>;
}
