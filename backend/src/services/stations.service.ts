import type {IStationRepository} from "../repositories/station/stations.repository.js";

export class StationService {
    constructor(private readonly stationRepository: IStationRepository) {}

}