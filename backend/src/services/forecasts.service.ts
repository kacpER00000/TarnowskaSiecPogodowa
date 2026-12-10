import type { IForecastRepository } from "../repositories/forecast/forecasts.repository.js";
import type { IReadingRepository } from "../repositories/reading/readings.repository.js";
import type { WeatherPrediction, WeatherPredictor } from "../predictor/weather_predictor.js";
import type { Forecast } from "../models/forecasts.model.js";
import type { Reading } from "../models/readings.model.js";
import type { ForecastDTO } from "../types/types.js";

export class ForecastService {
    constructor(
        private readonly forecastRepository: IForecastRepository,
        private readonly readingRepository: IReadingRepository,
        private readonly predictor: WeatherPredictor
    ) {}

    private mapToDTO(forecast: Forecast): ForecastDTO {
        return {
            id: forecast.id,
            createdAt: forecast.createdAt,
            predictions: forecast.predictions.map(this.roundPredictions),
        };
    }

    private roundPredictions(prediction: WeatherPrediction): WeatherPrediction {
        return {
            ...prediction,
            temperature: Math.round(prediction.temperature),
            pressure: Math.round(prediction.pressure),
            humidity: Math.round(prediction.humidity),
            rainPerHour: Math.round(prediction.rainPerHour)

        }
    }

    private aggregateReadingsIntoSteps(readings: Reading[], stepsCount = 12): Reading[] {
        const sorted = [...readings].sort(
            (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
        );

        if (sorted.length <= stepsCount) {
            return sorted;
        }

        const bucketMap = new Map<number, Reading[]>();
        for (const r of sorted) {
            const hourBucket = Math.floor(new Date(r.createdAt).getTime() / (60 * 60 * 1000));
            const list = bucketMap.get(hourBucket) ?? [];
            list.push(r);
            bucketMap.set(hourBucket, list);
        }

        const buckets = Array.from(bucketMap.entries())
            .sort(([a], [b]) => a - b)
            .map(([, group]) => group);

        if (buckets.length < stepsCount) {
            return sorted.slice(-stepsCount);
        }

        return buckets.slice(-stepsCount).map((group, idx) => {
            const len = group.length;
            const lastInGroup = group[len - 1]!;
            const avg = (fn: (r: Reading) => number) =>
                group.reduce((sum, item) => sum + fn(item), 0) / len;

            return {
                id: `agg_${idx}`,
                stationId: "global",
                temperature: avg((r) => r.temperature),
                feelTemperature: avg((r) => r.feelTemperature),
                pressure: avg((r) => r.pressure),
                humidity: avg((r) => r.humidity),
                dewPoint: avg((r) => r.dewPoint),
                windCurrentSpeed: avg((r) => r.windCurrentSpeed),
                windGustSpeed: avg((r) => r.windGustSpeed),
                windDirection: avg((r) => r.windDirection),
                rainPerHour: avg((r) => r.rainPerHour),
                indexUV: avg((r) => r.indexUV),
                pm25: avg((r) => r.pm25),
                pm10: avg((r) => r.pm10),
                createdAt: lastInGroup.createdAt,
            };
        });
    }

    public async generateNewForecast(recentReadings?: Reading[]): Promise<ForecastDTO> {
        try {
            const sourceReadings = recentReadings ?? (await this.readingRepository.findAll());
            const aggregatedSteps = this.aggregateReadingsIntoSteps(sourceReadings, 12);
            const predictions = this.predictor.predict(aggregatedSteps);
            const saved = await this.forecastRepository.create(predictions);
            return this.mapToDTO(saved);
        } catch (error) {
            throw error;
        }
    }

    public async getLatestForecast(): Promise<ForecastDTO | null> {
        try {
            const latest = await this.forecastRepository.findLatest();
            return latest ? this.mapToDTO(latest) : null;
        } catch (error) {
            throw error;
        }
    }

    public async getForecastsBetween(startDate: Date, endDate?: Date): Promise<ForecastDTO[]> {
        try {
            const effectiveEndDate = endDate ?? new Date();
            if (startDate > effectiveEndDate) {
                throw new Error("Data początkowa nie może być późniejsza niż data końcowa.");
            }
            const forecasts = await this.forecastRepository.findByDatesBetween(startDate, endDate);
            return forecasts.map((forecast) => this.mapToDTO(forecast));
        } catch (error) {
            throw error;
        }
    }
}
