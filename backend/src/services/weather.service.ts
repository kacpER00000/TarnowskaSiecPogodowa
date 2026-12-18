import type { IReadingRepository } from "../repositories/reading/readings.repository.js";
import type { IStationRepository } from "../repositories/station/stations.repository.js";
import type { CreateWeatherData, IWeatherRepository } from "../repositories/weather/weather.repository.js";
import type { Weather } from "../models/weather.model.js";
import type { WeatherDTO } from "../types/types.js";

export class WeatherService {
    constructor(
        private readonly weatherRepository: IWeatherRepository,
        private readonly stationRepository: IStationRepository,
        private readonly readingRepository: IReadingRepository
    ) {}

    private mapToDTO(weather: Weather): WeatherDTO {
        return {
            id: weather.id,
            temperature: weather.temperature,
            feelTemperature: weather.feelTemperature,
            pressure: weather.pressure,
            humidity: weather.humidity,
            dewPoint: weather.dewPoint,
            windCurrentSpeed: weather.windCurrentSpeed,
            windGustSpeed: weather.windGustSpeed,
            windDirection: weather.windDirection,
            rainPerHour: weather.rainPerHour,
            indexUV: weather.indexUV,
            pm25: weather.pm25,
            pm10: weather.pm10,
            createdAt: weather.createdAt,
        };
    }

    private calculateWeightedCircularMean(readings: { direction: number; speed: number }[]): number {
        if (readings.length === 0) return 0;

        const sinSum = readings.reduce(
            (sum, reading) => sum + Math.sin((reading.direction * Math.PI) / 180) * reading.speed,
            0
        );

        const cosSum = readings.reduce(
            (sum, reading) => sum + Math.cos((reading.direction * Math.PI) / 180) * reading.speed,
            0
        );

        if (Math.abs(sinSum) < 1e-10 && Math.abs(cosSum) < 1e-10) {
            return 0;
        }

        const meanAngle = (Math.atan2(sinSum, cosSum) * 180) / Math.PI;

        return (meanAngle + 360) % 360;
    }

    private round(value: number, decimals = 1): number {
        return Number(value.toFixed(decimals));
    }

    public async getLatestWeather(): Promise<WeatherDTO | null> {
        const latest = await this.weatherRepository.getLatest();
        return latest ? this.mapToDTO(latest) : null;
    }

    public async addCurrentWeather(): Promise<WeatherDTO | null> {
        const allStations = await this.stationRepository.findAll();
        const activeStations = allStations.filter((station) => station.active);
        const readings = await Promise.all(
            activeStations.map((station) => this.readingRepository.findLatestReadingByStationId(station.id))
        );
        const validReadings = readings.filter((reading): reading is NonNullable<typeof reading> => reading !== null);

        if (validReadings.length === 0) {
            return null;
        }

        const count = validReadings.length;
        const average = (selector: (reading: (typeof validReadings)[number]) => number, decimals: number): number =>
            this.round(validReadings.reduce((sum, reading) => sum + selector(reading), 0) / count, decimals);

        const weatherData: CreateWeatherData = {
            temperature: average((reading) => reading.temperature, 1),
            feelTemperature: average((reading) => reading.feelTemperature, 1),
            pressure: average((reading) => reading.pressure, 0),
            humidity: average((reading) => reading.humidity, 0),
            dewPoint: average((reading) => reading.dewPoint, 1),
            windCurrentSpeed: average((reading) => reading.windCurrentSpeed, 1),
            windGustSpeed: average((reading) => reading.windGustSpeed, 1),
            windDirection: this.round(
                this.calculateWeightedCircularMean(
                    validReadings.map((reading) => ({
                        direction: reading.windDirection,
                        speed: reading.windCurrentSpeed,
                    }))
                ),
                0
            ),
            rainPerHour: average((reading) => reading.rainPerHour, 1),
            indexUV: average((reading) => reading.indexUV, 0),
            pm25: average((reading) => reading.pm25, 0),
            pm10: average((reading) => reading.pm10, 0),
        };

        const created = await this.weatherRepository.create(weatherData);
        return this.mapToDTO(created);
    }
}
