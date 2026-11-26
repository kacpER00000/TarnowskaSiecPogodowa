import type { IReadingRepository } from "../repositories/reading/readings.repository.js";
import type { IStationRepository } from "../repositories/station/stations.repository.js";
import type { AddReadingRequest, ReadingDTO } from "../types/types.js";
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
            throw new Error("Invalid month for weather validation.");
        }

        if (data.temperature < limits.minTemp || data.temperature > limits.maxTemp) {
            throw new Error(
                `Temperature ${data.temperature}°C is out of realistic range (${limits.minTemp}°C to ${limits.maxTemp}°C) for month ${month + 1}.`
            );
        }

        if (data.feelTemperature < limits.minTemp - 15 || data.feelTemperature > limits.maxTemp + 15) {
            throw new Error(
                `Feel temperature ${data.feelTemperature}°C is out of realistic range for month ${month + 1}.`
            );
        }

        if (data.indexUV < 0 || data.indexUV > limits.maxUV) {
            throw new Error(
                `UV index ${data.indexUV} is out of realistic range (0 to ${limits.maxUV}) for month ${month + 1}.`
            );
        }

        if (data.humidity < 0 || data.humidity > 100) {
            throw new Error("Humidity must be between 0% and 100%.");
        }

        if (data.pressure < 870 || data.pressure > 1085) {
            throw new Error("Atmospheric pressure must be between 870 hPa and 1085 hPa.");
        }

        if (data.dewPoint < limits.minTemp - 15 || data.dewPoint > data.temperature) {
            throw new Error("Dew point cannot be higher than current temperature or below realistic minimum.");
        }

        if (data.windCurrentSpeed < 0 || data.windCurrentSpeed > 150) {
            throw new Error("Current wind speed must be between 0 and 150 m/s.");
        }

        if (data.windGustSpeed < 0 || data.windGustSpeed > 200 || data.windGustSpeed < data.windCurrentSpeed) {
            throw new Error("Wind gust speed must be non-negative, at most 200 m/s, and not less than current wind speed.");
        }

        if (data.windDirection < 0 || data.windDirection > 360) {
            throw new Error("Wind direction must be between 0 and 360 degrees.");
        }

        if (data.rainPerHour < 0 || data.rainPerHour > 300) {
            throw new Error("Rain per hour must be between 0 and 300 mm.");
        }

        if (data.pm25 < 0 || data.pm25 > 1000) {
            throw new Error("PM2.5 must be between 0 and 1000 µg/m³.");
        }

        if (data.pm10 < 0 || data.pm10 > 2000) {
            throw new Error("PM10 must be between 0 and 2000 µg/m³.");
        }
    }

    public async create(stationId: string, addReadingRequest: AddReadingRequest): Promise<ReadingDTO> {
        try {
            const station = await this.stationRepository.findById(stationId);
            if(!station.active) {
                throw new Error("You cannot add reading to inactive station");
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
                throw new Error("Number of hours must be greater than 0.");
            }
            const readings = await this.readingRepository.findLatestByStationId(stationId, hours);
            return readings.map((reading) => this.mapToDTO(reading));
        } catch (error) {
            throw error;
        }
    }

    public async getByStationIdAndDatesBetween(stationId: string, startDate: Date, endDate?: Date): Promise<ReadingDTO[]> {
        try {
            await this.stationRepository.findById(stationId);
            const effectiveEndDate = endDate ?? new Date();
            if (startDate > effectiveEndDate) {
                throw new Error("Start date cannot be after end date.");
            }
            const readings = await this.readingRepository.findByStationIdAndDatesBetween(stationId, startDate, endDate);
            return readings.map((reading) => this.mapToDTO(reading));
        } catch (error) {
            throw error;
        }
    }
}
