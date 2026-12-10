import type { IReadingRepository } from "./readings.repository.js";
import type { Reading } from "../../models/readings.model.js";
import { sub } from "date-fns";
import {
    type AddReadingRequest,
    type ChartDataPointDTO,
    MetricType,
} from "../../types/types.js";

export class MockReadingRepository implements IReadingRepository {
    private static numOfReadings = 0;

    constructor(private readings: Reading[] = []) {
        MockReadingRepository.numOfReadings = Math.max(
            MockReadingRepository.numOfReadings,
            readings.length
        );
    }

    create(stationId: string, data: AddReadingRequest): Promise<Reading> {
        MockReadingRepository.numOfReadings++;
        const reading: Reading = {
            id: MockReadingRepository.numOfReadings.toString(),
            stationId,
            ...data,
            createdAt: new Date(),
        };
        this.readings.push(reading);
        return Promise.resolve(reading);
    }

    findAll(): Promise<Reading[]> {
        const sorted = [...this.readings].sort(
            (a, b) => b.createdAt.getTime() - a.createdAt.getTime()
        );
        return Promise.resolve(sorted);
    }

    findByStationId(stationId: string): Promise<Reading[]> {
        const readings = this.readings
            .filter((r) => r.stationId === stationId)
            .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
        return Promise.resolve(readings);
    }

    findLatestByStationId(stationId: string, hours: number): Promise<Reading[]> {
        const endDate = new Date();
        const startDate = sub(endDate, { hours });
        const latestReadings = this.readings
            .filter(
                (r) =>
                    r.stationId === stationId &&
                    r.createdAt > startDate &&
                    r.createdAt <= endDate
            )
            .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
        return Promise.resolve(latestReadings);
    }

    findLatestReadingByStationId(stationId: string): Promise<Reading | null> {
        const latest = this.readings
            .filter((r) => r.stationId === stationId)
            .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())[0];
        return Promise.resolve(latest ?? null);
    }

    findMetricByStationIdAndDatesBetween(
        stationId: string,
        metric: MetricType,
        startDate: Date,
        end?: Date
    ): Promise<ChartDataPointDTO[]> {
        const endDate = end ?? new Date();
        const dataPoints: ChartDataPointDTO[] = this.readings
            .filter(
                (r) =>
                    r.stationId === stationId &&
                    r.createdAt > startDate &&
                    r.createdAt <= endDate
            )
            .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
            .map((r) => ({
                createdAt: r.createdAt,
                value: r[metric],
            }));
        return Promise.resolve(dataPoints);
    }
}
