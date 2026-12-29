import type { IStationRepository, UpdateStationDTO } from "./stations.repository.js";
import type { Station } from "../../models/stations.model.js";
import type { PublicUser } from "../../models/users.model.js";
import type { Mesh } from "../../models/mesh.model.js";
import type { AddStationRequest } from "../../types/types.js";
import type { IUserRepository } from "../user/users.repository.js";
import type { IMeshRepository } from "../mesh/mesh.repository.js";

export class MockStationRepository implements IStationRepository {
    private static lastId = 0;

    constructor(
        private stations: Station[] = [],
        private readonly userRepository?: IUserRepository,
        private readonly meshRepository?: IMeshRepository
    ) {
        MockStationRepository.lastId = Math.max(MockStationRepository.lastId, stations.length);
    }

    private async populateStation(station: Station): Promise<Station> {
        let owner: PublicUser | null = null;
        if (station.ownerId && this.userRepository) {
            try {
                const user = await this.userRepository.findById(station.ownerId);
                owner = {
                    id: user.id,
                    email: user.email,
                    login: user.login,
                    birthdate: user.birthdate,
                    role: user.role,
                    active: user.active,
                };
            } catch {
                owner = null;
            }
        }

        let mesh: Mesh | null = null;
        if (station.meshId && this.meshRepository) {
            try {
                mesh = await this.meshRepository.findById(station.meshId);
            } catch {
                mesh = null;
            }
        }

        return { ...station, owner, mesh };
    }

    public async create(ownerId: string, data: AddStationRequest): Promise<Station> {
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
        return this.populateStation(station);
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

    public async findAll(): Promise<Station[]> {
        return Promise.all(this.stations.map((station) => this.populateStation(station)));
    }

    public async findById(id: string): Promise<Station> {
        const station = this.stations.find((item) => item.id === id);
        if (!station) {
            throw new Error(`Nie znaleziono stacji o ID ${id}.`);
        }
        return this.populateStation(station);
    }

    public async findByOwnerId(ownerId: string): Promise<Station[]> {
        const stations = this.stations.filter((item) => item.ownerId === ownerId);
        return Promise.all(stations.map((station) => this.populateStation(station)));
    }

    public async findByMeshId(meshId: string): Promise<Station[]> {
        const stations = this.stations.filter((item) => item.meshId === meshId);
        return Promise.all(stations.map((station) => this.populateStation(station)));
    }

    public async update(ownerId: string | null, id: string, data: UpdateStationDTO): Promise<Station> {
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
        return this.populateStation(updatedStation);
    }
}
