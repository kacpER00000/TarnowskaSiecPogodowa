import type { CreateStationDTO, IStationRepository, UpdateStationDTO } from "./stations.repository.js";
import type { Station } from "../../models/stations.model.js";

export class MockStationRepository implements IStationRepository {
    private static numOfStations = 0;

    constructor(private stations: Station[] = []) {
    }

    create(data: CreateStationDTO): Promise<Station> {
        MockStationRepository.numOfStations++;
        const now = new Date();
        const station: Station = {
            id: MockStationRepository.numOfStations.toString(),
            ...data,
            createdAt: now,
            updatedAt: now,
        };
        this.stations.push(station);
        return Promise.resolve(station);
    }

    delete(id: string): Promise<boolean> {
        const station: Station | undefined = this.stations.find((s) => s.id === id);
        if (!station) {
            return Promise.resolve(false);
        }
        this.stations.splice(this.stations.indexOf(station), 1);
        return Promise.resolve(true);
    }

    findAll(): Promise<Station[]> {
        return Promise.resolve(this.stations);
    }

    findById(id: string): Promise<Station | null> {
        const station = this.stations.find((s) => s.id === id);
        if (!station) {
            return Promise.resolve(null);
        }
        return Promise.resolve(station);
    }

    findByOwnerId(ownerId: string): Promise<Station[]> {
        const stations = this.stations.filter((s) => s.ownerId === ownerId);
        return Promise.resolve(stations);
    }

    findByMeshId(meshId: string): Promise<Station[]> {
        const stations = this.stations.filter((s) => s.meshId === meshId);
        return Promise.resolve(stations);
    }

    update(id: string, data: UpdateStationDTO): Promise<Station | null> {
        const station = this.stations.find((s) => s.id === id);
        if (!station) {
            return Promise.resolve(null);
        }
        const updatedStation: Station = {
            ...station,
            ...data,
            updatedAt: new Date(),
        };
        this.stations = this.stations.map((s) => updatedStation.id === s.id ? updatedStation : s);
        return Promise.resolve(updatedStation);
    }
}
