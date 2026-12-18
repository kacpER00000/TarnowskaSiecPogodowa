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
            predictions: forecast.predictions.map((prediction) => this.roundPrediction(prediction)),
        };
    }

    private roundPrediction(prediction: WeatherPrediction): WeatherPrediction {
        return {
            ...prediction,
            temperature: Math.round(prediction.temperature),
            pressure: Math.round(prediction.pressure),
            humidity: Math.round(prediction.humidity),
            rainPerHour: Math.round(prediction.rainPerHour),
        };
    }

    private aggregateReadingsIntoSteps(readings: Reading[], stepsCount = 12): Reading[] {
        const sortedReadings = [...readings].sort(
            (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
        );

        if (sortedReadings.length <= stepsCount) {
            return sortedReadings;
        }

        const hourlyBuckets = new Map<number, Reading[]>();
        for (const reading of sortedReadings) {
            const hourBucket = Math.floor(new Date(reading.createdAt).getTime() / (60 * 60 * 1000));
            const bucketReadings = hourlyBuckets.get(hourBucket) ?? [];
            bucketReadings.push(reading);
            hourlyBuckets.set(hourBucket, bucketReadings);
        }

        const orderedBuckets = Array.from(hourlyBuckets.entries())
            .sort(([hourA], [hourB]) => hourA - hourB)
            .map(([, group]) => group);

        if (orderedBuckets.length < stepsCount) {
            return sortedReadings.slice(-stepsCount);
        }

        return orderedBuckets.slice(-stepsCount).map((group, index) => {
            const groupSize = group.length;
            const lastInGroup = group[groupSize - 1]!;
            const average = (selector: (reading: Reading) => number) =>
                group.reduce((sum, item) => sum + selector(item), 0) / groupSize;

            return {
                id: `agg_${index}`,
                stationId: "global",
                temperature: average((reading) => reading.temperature),
                feelTemperature: average((reading) => reading.feelTemperature),
                pressure: average((reading) => reading.pressure),
                humidity: average((reading) => reading.humidity),
                dewPoint: average((reading) => reading.dewPoint),
                windCurrentSpeed: average((reading) => reading.windCurrentSpeed),
                windGustSpeed: average((reading) => reading.windGustSpeed),
                windDirection: average((reading) => reading.windDirection),
                rainPerHour: average((reading) => reading.rainPerHour),
                indexUV: average((reading) => reading.indexUV),
                pm25: average((reading) => reading.pm25),
                pm10: average((reading) => reading.pm10),
                createdAt: lastInGroup.createdAt,
            };
        });
    }

    public async generateNewForecast(recentReadings?: Reading[]): Promise<ForecastDTO> {
        const sourceReadings = recentReadings ?? (await this.readingRepository.findAll());
        const aggregatedSteps = this.aggregateReadingsIntoSteps(sourceReadings, 12);
        const predictions = this.predictor.predict(aggregatedSteps);
        const savedForecast = await this.forecastRepository.create(predictions);
        return this.mapToDTO(savedForecast);
    }

    public async getLatestForecast(): Promise<ForecastDTO | null> {
        const latest = await this.forecastRepository.findLatest();
        return latest ? this.mapToDTO(latest) : null;
    }

    public async getForecastsBetween(startDate: Date, endDate?: Date): Promise<ForecastDTO[]> {
        const effectiveEndDate = endDate ?? new Date();
        if (startDate > effectiveEndDate) {
            throw new Error("Data początkowa nie może być późniejsza niż data końcowa.");
        }
        const forecasts = await this.forecastRepository.findByDatesBetween(startDate, endDate);
        return forecasts.map((forecast) => this.mapToDTO(forecast));
    }
}
