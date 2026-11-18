import type { Reading } from '../../models/readings.model.js';

export type CreateReadingDTO = Omit<Reading, 'id'>;
export type UpdateReadingDTO = Partial<Omit<Reading, 'id'>>;

export interface IReadingRepository {
    findAll(): Promise<Reading[]>;
    findById(id: string): Promise<Reading | null>;
    findByStationId(stationId: string): Promise<Reading[]>;
    findLatestByStationId(stationId: string): Promise<Reading | null>;
    create(data: CreateReadingDTO): Promise<Reading>;
    update(id: string, data: UpdateReadingDTO): Promise<Reading | null>;
    delete(id: string): Promise<boolean>;
}
