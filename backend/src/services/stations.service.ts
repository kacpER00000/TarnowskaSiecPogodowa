import type { IStationRepository, UpdateStationDTO } from "../repositories/station/stations.repository.js";
import type { Station } from "../models/stations.model.js";
import type { AddStationRequest, JwtPayload, MeshDTO, StationDTO, StationListDTO, UserDTO } from "../types/types.js";
import type { IUserRepository } from "../repositories/user/users.repository.js";
import type { IMeshRepository } from "../repositories/mesh/mesh.repository.js";
import type { IApiKeyRepository } from "../repositories/api_key/api_keys.repository.js";
import { format } from "date-fns";
import { weatherStationsActive } from "../metrics/index.js";

export class StationService {
    private readonly PAGE_SIZE = 10;

    constructor(
        private readonly stationRepository: IStationRepository,
        private readonly userRepository: IUserRepository,
        private readonly meshRepository?: IMeshRepository,
        private readonly apiKeyRepository?: IApiKeyRepository
    ) {}

    private async mapToDTO(station: Station): Promise<StationDTO> {
        let owner: UserDTO | null = null;
        if (station.owner !== undefined) {
            if (station.owner) {
                owner = {
                    userId: station.owner.id,
                    email: station.owner.email,
                    login: station.owner.login,
                    birthdate: format(new Date(station.owner.birthdate), "dd-MM-yyyy"),
                    role: station.owner.role,
                    active: station.owner.active,
                };
            }
        } else if (station.ownerId) {
            try {
                const user = await this.userRepository.findById(station.ownerId);
                owner = {
                    userId: user.id,
                    email: user.email,
                    login: user.login,
                    birthdate: format(new Date(user.birthdate), "dd-MM-yyyy"),
                    role: user.role,
                    active: user.active,
                };
            } catch {
                owner = null;
            }
        }

        let mesh: MeshDTO | null = null;
        if (station.mesh !== undefined) {
            if (station.mesh) {
                let meshOwner: UserDTO | null = null;
                if (station.mesh.owner !== undefined) {
                    if (station.mesh.owner) {
                        meshOwner = {
                            userId: station.mesh.owner.id,
                            email: station.mesh.owner.email,
                            login: station.mesh.owner.login,
                            birthdate: format(new Date(station.mesh.owner.birthdate), "dd-MM-yyyy"),
                            role: station.mesh.owner.role,
                            active: station.mesh.owner.active,
                        };
                    }
                } else if (station.mesh.ownerId) {
                    try {
                        const user = await this.userRepository.findById(station.mesh.ownerId);
                        meshOwner = {
                            userId: user.id,
                            email: user.email,
                            login: user.login,
                            birthdate: format(new Date(user.birthdate), "dd-MM-yyyy"),
                            role: user.role,
                            active: user.active,
                        };
                    } catch {
                        meshOwner = null;
                    }
                }

                mesh = {
                    id: station.mesh.id,
                    name: station.mesh.name,
                    description: station.mesh.description,
                    owner: meshOwner,
                };
            }
        } else if (station.meshId && this.meshRepository) {
            try {
                const foundMesh = await this.meshRepository.findById(station.meshId);
                let meshOwner: UserDTO | null = null;
                if (foundMesh.ownerId) {
                    try {
                        const user = await this.userRepository.findById(foundMesh.ownerId);
                        meshOwner = {
                            userId: user.id,
                            email: user.email,
                            login: user.login,
                            birthdate: format(new Date(user.birthdate), "dd-MM-yyyy"),
                            role: user.role,
                            active: user.active,
                        };
                    } catch {
                        meshOwner = null;
                    }
                }
                mesh = {
                    id: foundMesh.id,
                    name: foundMesh.name,
                    description: foundMesh.description,
                    owner: meshOwner,
                };
            } catch {
                mesh = null;
            }
        }

        return {
            id: station.id,
            name: station.name,
            lat: station.lat,
            lng: station.lng,
            elevation: station.elevation,
            active: station.active,
            owner,
            mesh,
            createdAt: station.createdAt,
            updatedAt: station.updatedAt,
        };
    }

    public async create(ownerId: string, addStationRequest: AddStationRequest): Promise<StationDTO> {
        const user = await this.userRepository.findById(ownerId);
        if (!user.active) {
            throw new Error("Nieaktywny użytkownik nie może utworzyć stacji.");
        }
        if (this.meshRepository) {
            await this.meshRepository.findById(addStationRequest.meshId);
        }
        const station = await this.stationRepository.create(ownerId, addStationRequest);
        return await this.mapToDTO(station);
    }

    private filterStationsBySearch(stations: StationDTO[], search?: string): StationDTO[] {
        const normalizedSearch = search?.trim().toLowerCase();
        if (!normalizedSearch) {
            return stations;
        }
        return stations.filter(
            (station) =>
                station.name.toLowerCase().includes(normalizedSearch) ||
                (station.mesh?.name.toLowerCase().includes(normalizedSearch) ?? false) ||
                (station.owner?.login.toLowerCase().includes(normalizedSearch) ?? false)
        );
    }

    private paginateStations(stations: StationDTO[], page: number): StationListDTO {
        const totalLength = stations.length;
        const pageCount = Math.ceil(totalLength / this.PAGE_SIZE);
        const skipCount = (page - 1) * this.PAGE_SIZE;

        const paginatedStations = [...stations].reverse().slice(skipCount, skipCount + this.PAGE_SIZE);

        return {
            stations: paginatedStations,
            page,
            pageCount,
            last: page >= pageCount,
        };
    }

    public async getAll(search?: string): Promise<StationDTO[]> {
        const stations = await this.stationRepository.findAll();
        const stationDTOs = await Promise.all(stations.map((station) => this.mapToDTO(station)));
        return this.filterStationsBySearch(stationDTOs, search);
    }

    public async getAllPaginated(page: number, search?: string): Promise<StationListDTO> {
        const filteredStations = await this.getAll(search);
        return this.paginateStations(filteredStations, page);
    }

    public async getById(id: string): Promise<StationDTO> {
        const station = await this.stationRepository.findById(id);
        return await this.mapToDTO(station);
    }

    public async getByOwnerId(ownerId: string, search?: string): Promise<StationDTO[]> {
        await this.userRepository.findById(ownerId);
        const stations = await this.stationRepository.findByOwnerId(ownerId);
        const stationDTOs = await Promise.all(stations.map((station) => this.mapToDTO(station)));
        return this.filterStationsBySearch(stationDTOs, search);
    }

    public async getByOwnerIdPaginated(ownerId: string, page: number, search?: string): Promise<StationListDTO> {
        const filteredStations = await this.getByOwnerId(ownerId, search);
        return this.paginateStations(filteredStations, page);
    }

    public async getByMeshId(meshId: string, search?: string): Promise<StationDTO[]> {
        if (this.meshRepository) {
            await this.meshRepository.findById(meshId);
        }
        const stations = await this.stationRepository.findByMeshId(meshId);
        const stationDTOs = await Promise.all(stations.map((station) => this.mapToDTO(station)));
        return this.filterStationsBySearch(stationDTOs, search);
    }

    public async getByMeshIdPaginated(meshId: string, page: number, search?: string): Promise<StationListDTO> {
        const filteredStations = await this.getByMeshId(meshId, search);
        return this.paginateStations(filteredStations, page);
    }

    public async update(id: string, accessToken: JwtPayload, updateStationData: UpdateStationDTO): Promise<StationDTO> {
        const user = await this.userRepository.findById(accessToken.userId);
        if (!user.active) {
            throw new Error("Nieaktywny użytkownik nie może zaktualizować stacji.");
        }
        const existingStation = await this.stationRepository.findById(id);
        if (existingStation.ownerId !== accessToken.userId && accessToken.role !== "admin") {
            throw new Error("Brak uprawnień do edycji tego zasobu.");
        }

        const dataToUpdate: UpdateStationDTO = { ...updateStationData };

        if (updateStationData.meshId && this.meshRepository) {
            await this.meshRepository.findById(updateStationData.meshId);
        }

        if (updateStationData.meshId === null) {
            dataToUpdate.active = false;
            if (this.apiKeyRepository) {
                const stationKeys = await this.apiKeyRepository.findByStationId(id);
                for (const key of stationKeys) {
                    if (!key.revokedAt) {
                        await this.apiKeyRepository.delete(key.userId, key.id);
                    }
                }
            }
        }

        if (dataToUpdate.active === true) {
            const effectiveMeshId = dataToUpdate.meshId !== undefined ? dataToUpdate.meshId : existingStation.meshId;
            if (!effectiveMeshId) {
                throw new Error("Nie można aktywować stacji bez przypisanej sieci mesh.");
            }
            if (this.apiKeyRepository) {
                const stationKeys = await this.apiKeyRepository.findByStationId(id);
                const hasActiveKey = stationKeys.some(
                    (key) => !key.revokedAt && new Date(key.expiresAt).getTime() > Date.now()
                );
                if (!hasActiveKey) {
                    throw new Error("Nie można aktywować stacji bez aktywnego klucza API.");
                }
            }
        }

        const updatedStation = await this.stationRepository.update(existingStation.ownerId, id, dataToUpdate);
        if (!existingStation.active && updatedStation.active) {
            weatherStationsActive.inc();
        } else if (existingStation.active && !updatedStation.active) {
            weatherStationsActive.dec();
        }
        return await this.mapToDTO(updatedStation);
    }

    public async delete(id: string, accessToken: JwtPayload): Promise<boolean> {
        const user = await this.userRepository.findById(accessToken.userId);
        if (!user.active) {
            throw new Error("Nieaktywny użytkownik nie może usunąć stacji.");
        }
        const station = await this.stationRepository.findById(id);
        if (station.ownerId !== accessToken.userId && accessToken.role !== "admin") {
            throw new Error("Brak uprawnień do edycji tego zasobu.");
        }

        if (this.apiKeyRepository) {
            const stationKeys = await this.apiKeyRepository.findByStationId(id);
            for (const key of stationKeys) {
                if (!key.revokedAt) {
                    await this.apiKeyRepository.delete(key.userId, key.id);
                }
            }
        }

        const deleted = await this.stationRepository.delete(station.ownerId, id);
        if (deleted && station.active) {
            weatherStationsActive.dec();
        }
        return deleted;
    }
}
