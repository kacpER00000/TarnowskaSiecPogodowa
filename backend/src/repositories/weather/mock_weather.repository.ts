import type { CreateWeatherData, IWeatherRepository } from "./weather.repository.js";
import type { Weather } from "../../models/weather.model.js";

export class MockWeatherRepository implements IWeatherRepository {
    private static lastId = 0;

    constructor(private entries: Weather[] = []) {
        MockWeatherRepository.lastId = Math.max(MockWeatherRepository.lastId, entries.length);
    }

    public create(data: CreateWeatherData): Promise<Weather> {
        MockWeatherRepository.lastId++;
        const weather: Weather = {
            id: MockWeatherRepository.lastId.toString(),
            ...data,
            createdAt: new Date(),
        };
        this.entries.push(weather);
        return Promise.resolve(weather);
    }

    public getLatest(): Promise<Weather | null> {
        const latest = [...this.entries].sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())[0];
        return Promise.resolve(latest ?? null);
    }
}
