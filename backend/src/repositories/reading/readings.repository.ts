import type { Reading } from '../../models/readings.model.js';
import type {AddReadingRequest} from "../../types/types.js";


export interface IReadingRepository {
    findAll(): Promise<Reading[]>;
    findByStationId(stationId: string): Promise<Reading[]>;
    findLatestByStationId(stationId: string, hours: number): Promise<Reading[]>;
    findByStationIdAndDatesBetween(stationId: string, startDate: Date, endDate?: Date): Promise<Reading[]>;
    create(stationId: string, data: AddReadingRequest): Promise<Reading>;
}
