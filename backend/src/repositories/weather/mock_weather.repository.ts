import type { CreateWeatherData, IWeatherRepository } from "./weather.repository.js";
import type { Weather } from "../../models/weather.model.js";

export class MockWeatherRepository implements IWeatherRepository {
    private static numOfEntries = 0;

    constructor(private entries: Weather[] = []) {
        MockWeatherRepository.numOfEntries = Math.max(
            MockWeatherRepository.numOfEntries,
            entries.length
        );
    }

    public create(data: CreateWeatherData): Promise<Weather> {
        MockWeatherRepository.numOfEntries++;
        const weather: Weather = {
            id: MockWeatherRepository.numOfEntries.toString(),
            ...data,
            createdAt: new Date(),
        };
        this.entries.push(weather);
        return Promise.resolve(weather);
    }

    public getLatest(): Promise<Weather | null> {
        const latest = [...this.entries].sort(
            (a, b) => b.createdAt.getTime() - a.createdAt.getTime()
        )[0];
        return Promise.resolve(latest ?? null);
    }
}
