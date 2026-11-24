import type { IForecastRepository } from "./forecasts.repository.js";
import type { Forecast } from "../../models/forecasts.model.js";
import type { WeatherPrediction } from "../../predictor/weather_predictor.js";

export class MockForecastRepository implements IForecastRepository {
    private static numOfForecasts = 0;

    constructor(private forecasts: Forecast[] = []) {
        MockForecastRepository.numOfForecasts = Math.max(
            MockForecastRepository.numOfForecasts,
            forecasts.length
        );
    }

    create(predictions: WeatherPrediction[]): Promise<Forecast> {
        MockForecastRepository.numOfForecasts++;
        const forecast: Forecast = {
            id: MockForecastRepository.numOfForecasts.toString(),
            createdAt: new Date(),
            predictions,
        };
        this.forecasts.push(forecast);
        return Promise.resolve(forecast);
    }

    findLatest(): Promise<Forecast | null> {
        if (this.forecasts.length === 0) {
            return Promise.resolve(null);
        }
        const sorted = [...this.forecasts].sort(
            (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        );
        return Promise.resolve(sorted[0] ?? null);
    }

    findByDatesBetween(startDate: Date, end?: Date): Promise<Forecast[]> {
        const endDate = end ?? new Date();
        const filtered = this.forecasts.filter(
            (f) => f.createdAt > startDate && f.createdAt <= endDate
        );
        return Promise.resolve(filtered);
    }
}
