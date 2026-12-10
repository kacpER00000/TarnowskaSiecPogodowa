import type { IReadingRepository } from "../repositories/reading/readings.repository.js";
import type { IStationRepository } from "../repositories/station/stations.repository.js";
import type { CreateWeatherData, IWeatherRepository } from "../repositories/weather/weather.repository.js";
import type { Weather } from "../models/weather.model.js";
import type { WeatherDTO } from "../types/types.js";

export class WeatherService {
    constructor(
        private readonly weatherRepository: IWeatherRepository,
        private readonly stationRepository: IStationRepository,
        private readonly readingsRepository: IReadingRepository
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

    private calculateWeightedCircularMean(
        readings: { direction: number; speed: number }[]
    ): number {
        if (readings.length === 0) return 0;

        const sinSum = readings.reduce(
            (acc, r) => acc + Math.sin((r.direction * Math.PI) / 180) * r.speed,
            0
        );

        const cosSum = readings.reduce(
            (acc, r) => acc + Math.cos((r.direction * Math.PI) / 180) * r.speed,
            0
        );

        if (Math.abs(sinSum) < 1e-10 && Math.abs(cosSum) < 1e-10) {
            return 0;
        }

        const mean = (Math.atan2(sinSum, cosSum) * 180) / Math.PI;

        return (mean + 360) % 360;
    }

    private round(value: number, decimals = 1): number {
        return Number(value.toFixed(decimals));
    }

    public async getLatestWeather(): Promise<WeatherDTO | null> {
        try {
            const latest = await this.weatherRepository.getLatest();
            return latest ? this.mapToDTO(latest) : null;
        } catch (error) {
            throw error;
        }
    }

    public async addCurrentWeather(): Promise<WeatherDTO | null> {
        try {
            const allStations = await this.stationRepository.findAll();
            const activeStations = allStations.filter((station) => station.active);
            const readings = await Promise.all(
                activeStations.map((s) =>
                    this.readingsRepository.findLatestReadingByStationId(s.id)
                )
            );
            const validReadings = readings.filter(
                (r): r is NonNullable<typeof r> => r !== null
            );

            if (validReadings.length === 0) {
                return null;
            }

            const count = validReadings.length;
            const newData: CreateWeatherData = {
                temperature: this.round(
                    validReadings.reduce((acc, r) => acc + r.temperature, 0) / count,
                    1
                ),
                feelTemperature: this.round(
                    validReadings.reduce((acc, r) => acc + r.feelTemperature, 0) / count,
                    1
                ),
                pressure: this.round(
                    validReadings.reduce((acc, r) => acc + r.pressure, 0) / count,
                    0
                ),
                humidity: this.round(
                    validReadings.reduce((acc, r) => acc + r.humidity, 0) / count,
                    0
                ),
                dewPoint: this.round(
                    validReadings.reduce((acc, r) => acc + r.dewPoint, 0) / count,
                    1
                ),
                windCurrentSpeed: this.round(
                    validReadings.reduce((acc, r) => acc + r.windCurrentSpeed, 0) / count,
                    1
                ),
                windGustSpeed: this.round(
                    validReadings.reduce((acc, r) => acc + r.windGustSpeed, 0) / count,
                    1
                ),
                windDirection: this.round(
                    this.calculateWeightedCircularMean(
                        validReadings.map((r) => ({
                            direction: r.windDirection,
                            speed: r.windCurrentSpeed,
                        }))
                    ),
                    0
                ),
                rainPerHour: this.round(
                    validReadings.reduce((acc, r) => acc + r.rainPerHour, 0) / count,
                    1
                ),
                indexUV: this.round(
                    validReadings.reduce((acc, r) => acc + r.indexUV, 0) / count,
                    0
                ),
                pm25: this.round(
                    validReadings.reduce((acc, r) => acc + r.pm25, 0) / count,
                    0
                ),
                pm10: this.round(
                    validReadings.reduce((acc, r) => acc + r.pm10, 0) / count,
                    0
                ),
            };

            const created = await this.weatherRepository.create(newData);
            return this.mapToDTO(created);
        } catch (error) {
            throw error;
        }
    }
}
