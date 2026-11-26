import type { IReadingRepository} from "./readings.repository.js";
import type { Reading } from "../../models/readings.model.js";
import {sub} from "date-fns";
import type {AddReadingRequest} from "../../types/types.js";


export class MockReadingRepository implements IReadingRepository {
    private static numOfReadings = 0;

    constructor(private readings: Reading[] = []) {
        MockReadingRepository.numOfReadings = Math.max(MockReadingRepository.numOfReadings, readings.length);
    }

    create(stationId: string, data: AddReadingRequest): Promise<Reading> {
        MockReadingRepository.numOfReadings++;
        const reading: Reading = {
            id: MockReadingRepository.numOfReadings.toString(),
            stationId,
            ...data,
            createdAt: new Date()
        };
        this.readings.push(reading);
        return Promise.resolve(reading);
    }

    findAll(): Promise<Reading[]> {
        return Promise.resolve(this.readings);
    }

    findByStationId(stationId: string): Promise<Reading[]> {
        const readings = this.readings.filter((r) => r.stationId === stationId);
        return Promise.resolve(readings);
    }

    findLatestByStationId(stationId: string, hours: number): Promise<Reading[]> {
        const startDate = sub(new Date(), { hours: hours })
        const endDate = new Date();
        const latestReadings = this.readings.filter((r) => r.stationId === stationId && (r.createdAt > startDate && r.createdAt <= endDate));
        return Promise.resolve(latestReadings);
    }

    findByStationIdAndDatesBetween(stationId: string, startDate: Date, end?: Date): Promise<Reading[]> {
        const endDate = end ? end : new Date();
        const stationReadings = this.readings.filter((r) => r.stationId === stationId && (r.createdAt > startDate && r.createdAt <= endDate));
        return Promise.resolve(stationReadings);
    }

}
