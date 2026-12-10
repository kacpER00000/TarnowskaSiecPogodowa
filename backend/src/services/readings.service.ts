import type { IReadingRepository } from "../repositories/reading/readings.repository.js";
import type { IStationRepository } from "../repositories/station/stations.repository.js";
import {type AddReadingRequest, type ChartDataPointDTO, MetricType, type ReadingDTO} from "../types/types.js";
import type { Reading } from "../models/readings.model.js";
import { getIO } from "../socket.js";

interface MonthlyWeatherLimits {
    minTemp: number;
    maxTemp: number;
    maxUV: number;
}

const MONTHLY_LIMITS: Record<number, MonthlyWeatherLimits> = {
    0:  { minTemp: -35, maxTemp: 18, maxUV: 3 },
    1:  { minTemp: -35, maxTemp: 22, maxUV: 4 },
    2:  { minTemp: -25, maxTemp: 27, maxUV: 6 },
    3:  { minTemp: -15, maxTemp: 32, maxUV: 8 },
    4:  { minTemp: -5,  maxTemp: 36, maxUV: 10 },
    5:  { minTemp: 0,   maxTemp: 40, maxUV: 11 },
    6:  { minTemp: 3,   maxTemp: 42, maxUV: 11 },
    7:  { minTemp: 2,   maxTemp: 42, maxUV: 10 },
    8:  { minTemp: -5,  maxTemp: 36, maxUV: 8 },
    9:  { minTemp: -15, maxTemp: 29, maxUV: 5 },
    10: { minTemp: -25, maxTemp: 24, maxUV: 3 },
    11: { minTemp: -35, maxTemp: 18, maxUV: 2 },
};

export class ReadingService {
    constructor(
        private readonly readingRepository: IReadingRepository,
        private readonly stationRepository: IStationRepository
    ) {}

    private mapToDTO(reading: Reading): ReadingDTO {
        return {
            id: reading.id,
            stationId: reading.stationId,
            temperature: reading.temperature,
            feelTemperature: reading.feelTemperature,
            pressure: reading.pressure,
            humidity: reading.humidity,
            dewPoint: reading.dewPoint,
            windCurrentSpeed: reading.windCurrentSpeed,
            windGustSpeed: reading.windGustSpeed,
            windDirection: reading.windDirection,
            rainPerHour: reading.rainPerHour,
            indexUV: reading.indexUV,
            pm25: reading.pm25,
            pm10: reading.pm10,
            createdAt: reading.createdAt,
        };
    }

    private validateReadingData(data: AddReadingRequest, date: Date = new Date()): void {
        const month = date.getMonth();
        const limits = MONTHLY_LIMITS[month];

        if (!limits) {
            throw new Error("Nieprawidłowy miesiąc dla walidacji danych pogodowych.");
        }

        if (data.temperature < limits.minTemp || data.temperature > limits.maxTemp) {
            throw new Error(
                `Temperatura ${data.temperature}°C jest poza realistycznym zakresem (${limits.minTemp}°C do ${limits.maxTemp}°C) dla miesiąca ${month + 1}.`
            );
        }

        if (data.feelTemperature < limits.minTemp - 15 || data.feelTemperature > limits.maxTemp + 15) {
            throw new Error(
                `Temperatura odczuwalna ${data.feelTemperature}°C jest poza realistycznym zakresem dla miesiąca ${month + 1}.`
            );
        }

        if (data.indexUV < 0 || data.indexUV > limits.maxUV) {
            throw new Error(
                `Indeks UV ${data.indexUV} jest poza realistycznym zakresem (0 do ${limits.maxUV}) dla miesiąca ${month + 1}.`
            );
        }

        if (data.humidity < 0 || data.humidity > 100) {
            throw new Error("Wilgotność musi mieścić się w przedziale od 0% do 100%.");
        }

        if (data.pressure < 870 || data.pressure > 1085) {
            throw new Error("Ciśnienie atmosferyczne musi mieścić się w przedziale od 870 hPa do 1085 hPa.");
        }

        if (data.dewPoint < limits.minTemp - 15 || data.dewPoint > data.temperature) {
            throw new Error("Punkt rosy nie może być wyższy niż aktualna temperatura ani poniżej realistycznego minimum.");
        }

        if (data.windCurrentSpeed < 0 || data.windCurrentSpeed > 150) {
            throw new Error("Aktualna prędkość wiatru musi mieścić się w przedziale od 0 do 150 m/s.");
        }

        if (data.windGustSpeed < 0 || data.windGustSpeed > 200 || data.windGustSpeed < data.windCurrentSpeed) {
            throw new Error("Prędkość porywów wiatru musi być nieujemna, wynosić maksymalnie 200 m/s i być nie mniejsza niż aktualna prędkość wiatru.");
        }

        if (data.windDirection < 0 || data.windDirection > 360) {
            throw new Error("Kierunek wiatru musi mieścić się w przedziale od 0 do 360 stopni.");
        }

        if (data.rainPerHour < 0 || data.rainPerHour > 300) {
            throw new Error("Opady na godzinę muszą mieścić się w przedziale od 0 do 300 mm.");
        }

        if (data.pm25 < 0 || data.pm25 > 1000) {
            throw new Error("PM2.5 musi mieścić się w przedziale od 0 do 1000 µg/m³.");
        }

        if (data.pm10 < 0 || data.pm10 > 2000) {
            throw new Error("PM10 musi mieścić się w przedziale od 0 do 2000 µg/m³.");
        }
    }

    public async create(stationId: string, addReadingRequest: AddReadingRequest): Promise<ReadingDTO> {
        try {
            const station = await this.stationRepository.findById(stationId);
            if(!station.active) {
                throw new Error("Nie można dodać odczytu do nieaktywnej stacji.");
            }
            this.validateReadingData(addReadingRequest);
            const reading = await this.readingRepository.create(stationId, addReadingRequest);
            const readingDTO = this.mapToDTO(reading);
            getIO()?.to(`station:${station.id}`).emit("reading", readingDTO);
            return readingDTO;
        } catch (error) {
            throw error;
        }
    }

    public async getByStationId(stationId: string): Promise<ReadingDTO[]> {
        try {
            await this.stationRepository.findById(stationId);
            const readings = await this.readingRepository.findByStationId(stationId);
            return readings.map((reading) => this.mapToDTO(reading));
        } catch (error) {
            throw error;
        }
    }

    public async getLatestByStationId(stationId: string, hours: number = 1): Promise<ReadingDTO[]> {
        try {
            await this.stationRepository.findById(stationId);
            if (hours <= 0) {
                throw new Error("Liczba godzin musi być większa niż 0.");
            }
            const readings = await this.readingRepository.findLatestByStationId(stationId, hours);
            return readings.map((reading) => this.mapToDTO(reading));
        } catch (error) {
            throw error;
        }
    }

    public async getLatestReadingByStationId(stationId: string): Promise<ReadingDTO | null> {
        try {
            await this.stationRepository.findById(stationId);
            const reading = await this.readingRepository.findLatestReadingByStationId(stationId);
            return reading ? this.mapToDTO(reading) : null;
        } catch (error) {
            throw error;
        }
    }

    public async getMetricByStationIdAndDatesBetween(stationId: string, metric: MetricType, startDate: Date, endDate?: Date): Promise<ChartDataPointDTO[]> {
        try {
            await this.stationRepository.findById(stationId);
            const effectiveEndDate = endDate ?? new Date();
            if (startDate > effectiveEndDate) {
                throw new Error("Data początkowa nie może być późniejsza niż data końcowa.");
            }
            return await this.readingRepository.findMetricByStationIdAndDatesBetween(stationId, metric, startDate, endDate);
        } catch (error) {
            throw error;
        }
    }
}
