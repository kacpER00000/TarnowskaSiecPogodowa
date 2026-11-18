import type { CreateReadingDTO, IReadingRepository, UpdateReadingDTO } from "./readings.repository.js";
import type { Reading } from "../../models/readings.model.js";

export class MockReadingRepository implements IReadingRepository {
    private static numOfReadings = 0;

    constructor(private readings: Reading[] = []) {
    }

    create(data: CreateReadingDTO): Promise<Reading> {
        MockReadingRepository.numOfReadings++;
        const reading: Reading = {
            id: MockReadingRepository.numOfReadings.toString(),
            ...data,
        };
        this.readings.push(reading);
        return Promise.resolve(reading);
    }

    delete(id: string): Promise<boolean> {
        const reading: Reading | undefined = this.readings.find((r) => r.id === id);
        if (!reading) {
            return Promise.resolve(false);
        }
        this.readings.splice(this.readings.indexOf(reading), 1);
        return Promise.resolve(true);
    }

    findAll(): Promise<Reading[]> {
        return Promise.resolve(this.readings);
    }

    findById(id: string): Promise<Reading | null> {
        const reading = this.readings.find((r) => r.id === id);
        if (!reading) {
            return Promise.resolve(null);
        }
        return Promise.resolve(reading);
    }

    findByStationId(stationId: string): Promise<Reading[]> {
        const readings = this.readings.filter((r) => r.stationId === stationId);
        return Promise.resolve(readings);
    }

    findLatestByStationId(stationId: string): Promise<Reading | null> {
        const stationReadings = this.readings.filter((r) => r.stationId === stationId);
        const latest = stationReadings[stationReadings.length - 1];
        if (!latest) {
            return Promise.resolve(null);
        }
        return Promise.resolve(latest);
    }

    update(id: string, data: UpdateReadingDTO): Promise<Reading | null> {
        const reading = this.readings.find((r) => r.id === id);
        if (!reading) {
            return Promise.resolve(null);
        }
        const updatedReading: Reading = {
            ...reading,
            ...data,
        };
        this.readings = this.readings.map((r) => updatedReading.id === r.id ? updatedReading : r);
        return Promise.resolve(updatedReading);
    }
}
