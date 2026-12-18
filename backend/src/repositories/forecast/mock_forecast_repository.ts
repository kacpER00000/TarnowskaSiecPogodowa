import type { IForecastRepository } from "./forecasts.repository.js";
import type { Forecast } from "../../models/forecasts.model.js";
import type { WeatherPrediction } from "../../predictor/weather_predictor.js";

export class MockForecastRepository implements IForecastRepository {
    private static lastId = 0;

    constructor(private forecasts: Forecast[] = []) {
        MockForecastRepository.lastId = Math.max(MockForecastRepository.lastId, forecasts.length);
    }

    public create(predictions: WeatherPrediction[]): Promise<Forecast> {
        MockForecastRepository.lastId++;
        const forecast: Forecast = {
            id: MockForecastRepository.lastId.toString(),
            createdAt: new Date(),
            predictions,
        };
        this.forecasts.push(forecast);
        return Promise.resolve(forecast);
    }

    public findLatest(): Promise<Forecast | null> {
        if (this.forecasts.length === 0) {
            return Promise.resolve(null);
        }
        const sorted = [...this.forecasts].sort(
            (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        );
        return Promise.resolve(sorted[0] ?? null);
    }

    public findByDatesBetween(startDate: Date, endDate?: Date): Promise<Forecast[]> {
        const effectiveEndDate = endDate ?? new Date();
        const filtered = this.forecasts.filter(
            (forecast) => forecast.createdAt >= startDate && forecast.createdAt <= effectiveEndDate
        );
        return Promise.resolve(filtered);
    }
}
