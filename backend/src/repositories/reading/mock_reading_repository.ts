import type { IReadingRepository } from "./readings.repository.js";
import type { Reading } from "../../models/readings.model.js";
import { sub } from "date-fns";
import { type AddReadingRequest, type ChartDataPointDTO, MetricType } from "../../types/types.js";

export class MockReadingRepository implements IReadingRepository {
    private static lastId = 0;

    constructor(private readings: Reading[] = []) {
        MockReadingRepository.lastId = Math.max(MockReadingRepository.lastId, readings.length);
    }

    public create(stationId: string, data: AddReadingRequest): Promise<Reading> {
        MockReadingRepository.lastId++;
        const reading: Reading = {
            id: MockReadingRepository.lastId.toString(),
            stationId,
            ...data,
            createdAt: new Date(),
        };
        this.readings.push(reading);
        return Promise.resolve(reading);
    }

    public findAll(): Promise<Reading[]> {
        const sorted = [...this.readings].sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
        return Promise.resolve(sorted);
    }

    public findByStationId(stationId: string): Promise<Reading[]> {
        const readings = this.readings
            .filter((reading) => reading.stationId === stationId)
            .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
        return Promise.resolve(readings);
    }

    public findLatestByStationId(stationId: string, hours: number): Promise<Reading[]> {
        const endDate = new Date();
        const startDate = sub(endDate, { hours });
        const latestReadings = this.readings
            .filter(
                (reading) =>
                    reading.stationId === stationId && reading.createdAt > startDate && reading.createdAt <= endDate
            )
            .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
        return Promise.resolve(latestReadings);
    }

    public findLatestReadingByStationId(stationId: string): Promise<Reading | null> {
        const latest = this.readings
            .filter((reading) => reading.stationId === stationId)
            .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())[0];
        return Promise.resolve(latest ?? null);
    }

    public findMetricByStationIdAndDatesBetween(
        stationId: string,
        metric: MetricType,
        startDate: Date,
        endDate?: Date
    ): Promise<ChartDataPointDTO[]> {
        const effectiveEndDate = endDate ?? new Date();
        const dataPoints: ChartDataPointDTO[] = this.readings
            .filter(
                (reading) =>
                    reading.stationId === stationId &&
                    reading.createdAt > startDate &&
                    reading.createdAt <= effectiveEndDate
            )
            .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
            .map((reading) => ({
                createdAt: reading.createdAt,
                value: reading[metric],
            }));
        return Promise.resolve(dataPoints);
    }
}
