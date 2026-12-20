import type { IStationRepository, UpdateStationDTO } from "./stations.repository.js";
import type { Station } from "../../models/stations.model.js";
import type { AddStationRequest } from "../../types/types.js";

export class MockStationRepository implements IStationRepository {
    private static lastId = 0;

    constructor(private stations: Station[] = []) {
        MockStationRepository.lastId = Math.max(MockStationRepository.lastId, stations.length);
    }

    public create(ownerId: string, data: AddStationRequest): Promise<Station> {
        const now = new Date();
        MockStationRepository.lastId++;
        const station: Station = {
            id: MockStationRepository.lastId.toString(),
            ...data,
            ownerId,
            active: false,
            createdAt: now,
            updatedAt: now,
        };
        this.stations.push(station);
        return Promise.resolve(station);
    }

    public delete(ownerId: string | null, id: string): Promise<boolean> {
        const station = this.stations.find((item) => item.id === id);
        if (!station) {
            throw new Error(`Nie znaleziono stacji o ID ${id}.`);
        }
        if (ownerId !== null && station.ownerId !== ownerId) {
            throw new Error("Brak uprawnień do edycji tego zasobu.");
        }
        const updatedStation = { ...station, active: false };
        this.stations = this.stations.map((item) => (item.id === updatedStation.id ? updatedStation : item));
        return Promise.resolve(true);
    }

    public findAll(): Promise<Station[]> {
        return Promise.resolve(this.stations);
    }

    public findById(id: string): Promise<Station> {
        const station = this.stations.find((item) => item.id === id);
        if (!station) {
            throw new Error(`Nie znaleziono stacji o ID ${id}.`);
        }
        return Promise.resolve(station);
    }

    public findByOwnerId(ownerId: string): Promise<Station[]> {
        const stations = this.stations.filter((item) => item.ownerId === ownerId);
        return Promise.resolve(stations);
    }

    public findByMeshId(meshId: string): Promise<Station[]> {
        const stations = this.stations.filter((item) => item.meshId === meshId);
        return Promise.resolve(stations);
    }

    public update(ownerId: string | null, id: string, data: UpdateStationDTO): Promise<Station> {
        const station = this.stations.find((item) => item.id === id);
        if (!station) {
            throw new Error(`Nie znaleziono stacji o ID ${id}.`);
        }
        if (ownerId !== null && station.ownerId !== ownerId) {
            throw new Error("Brak uprawnień do edycji tego zasobu.");
        }
        const updatedStation: Station = {
            ...station,
            ...data,
            updatedAt: new Date(),
        };
        this.stations = this.stations.map((item) => (updatedStation.id === item.id ? updatedStation : item));
        return Promise.resolve(updatedStation);
    }
}
