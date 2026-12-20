import type { Reading } from "../../models/readings.model.js";
import { type AddReadingRequest, type ChartDataPointDTO, MetricType } from "../../types/types.js";

export interface IReadingRepository {
    findAll(): Promise<Reading[]>;
    findByStationId(stationId: string): Promise<Reading[]>;
    findLatestByStationId(stationId: string, hours: number): Promise<Reading[]>;
    findLatestReadingByStationId(stationId: string): Promise<Reading | null>;
    findMetricByStationIdAndDatesBetween(
        stationId: string,
        metric: MetricType,
        startDate: Date,
        endDate?: Date
    ): Promise<ChartDataPointDTO[]>;
    create(stationId: string, data: AddReadingRequest): Promise<Reading>;
}
