import type {
    IStationRepository,
    UpdateStationRequest
} from "./stations.repository.js";
import type { Station } from "../../models/stations.model.js";
import type {AddStationRequest} from "../../types/types.js";

export class MockStationRepository implements IStationRepository {
    private static numOfStations = 0;

    constructor(private stations: Station[] = []) {
        MockStationRepository.numOfStations = Math.max(MockStationRepository.numOfStations, stations.length);
    }

    create(ownerId: string, data: AddStationRequest): Promise<Station> {
        const now = new Date();
        MockStationRepository.numOfStations++;
        const station: Station = {
            id: MockStationRepository.numOfStations.toString(),
            ...data,
            ownerId: ownerId,
            active: false,
            createdAt: now,
            updatedAt: now,
        };
        this.stations.push(station);
        return Promise.resolve(station);
    }

    delete(ownerId: string | null, id: string): Promise<boolean> {
        const station: Station | undefined = this.stations.find((s) => s.id === id);
        if (!station) {
            throw new Error(`Nie znaleziono stacji o ID ${id}.`);
        }
        if (ownerId !== null && station.ownerId !== ownerId) {
            throw new Error("Brak uprawnień do edycji tego zasobu.");
        }
        const updatedStation  = {...station, active: false};
        this.stations = this.stations.map((station) => station.id === updatedStation.id ? updatedStation : station);
        return Promise.resolve(true);
    }

    findAll(): Promise<Station[]> {
        return Promise.resolve(this.stations);
    }

    findById(id: string): Promise<Station> {
        const station = this.stations.find((s) => s.id === id);
        if (!station) {
            throw new Error(`Nie znaleziono stacji o ID ${id}.`);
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

    update(ownerId: string | null, id: string, data: UpdateStationRequest): Promise<Station> {
        const station = this.stations.find((s) => s.id === id);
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
        this.stations = this.stations.map((s) => updatedStation.id === s.id ? updatedStation : s);
        return Promise.resolve(updatedStation);
    }
}
