import { isValidObjectId, Types } from "mongoose";
import { sub } from "date-fns";
import type { IReadingRepository } from "./readings.repository.js";
import type { Reading } from "../../models/readings.model.js";
import { type AddReadingRequest, type ChartDataPointDTO, MetricType } from "../../types/types.js";
import { ReadingModel, type IReadingDocument } from "../../schemas/readings.schema.js";

type LeanReading = IReadingDocument & { _id: Types.ObjectId };

export class MongooseReadingRepository implements IReadingRepository {
    private mapToModel(doc: LeanReading): Reading {
        return {
            id: doc._id.toString(),
            stationId: doc.stationId.toString(),
            temperature: doc.temperature,
            feelTemperature: doc.feelTemperature,
            pressure: doc.pressure,
            humidity: doc.humidity,
            dewPoint: doc.dewPoint,
            windCurrentSpeed: doc.windCurrentSpeed,
            windGustSpeed: doc.windGustSpeed,
            windDirection: doc.windDirection,
            rainPerHour: doc.rainPerHour,
            indexUV: doc.indexUV,
            pm25: doc.pm25,
            pm10: doc.pm10,
            createdAt: doc.createdAt,
        };
    }

    public async create(stationId: string, data: AddReadingRequest): Promise<Reading> {
        if (!isValidObjectId(stationId)) {
            throw new Error("Nieprawidłowy identyfikator stacji (stationId).");
        }

        const created = await ReadingModel.create({
            ...data,
            stationId: new Types.ObjectId(stationId),
        });

        return this.mapToModel(created.toObject());
    }

    public async findAll(): Promise<Reading[]> {
        const readings = await ReadingModel.find().sort({ createdAt: -1 }).lean<LeanReading[]>();
        return readings.map((r) => this.mapToModel(r));
    }

    public async findByStationId(stationId: string): Promise<Reading[]> {
        if (!isValidObjectId(stationId)) {
            return [];
        }
        const readings = await ReadingModel.find({
            stationId: new Types.ObjectId(stationId),
        })
            .sort({ createdAt: -1 })
            .lean<LeanReading[]>();
        return readings.map((r) => this.mapToModel(r));
    }

    public async findLatestByStationId(stationId: string, hours: number): Promise<Reading[]> {
        if (!isValidObjectId(stationId)) {
            return [];
        }
        const endDate = new Date();
        const startDate = sub(endDate, { hours });

        const readings = await ReadingModel.find({
            stationId: new Types.ObjectId(stationId),
            createdAt: { $gt: startDate, $lte: endDate },
        })
            .sort({ createdAt: -1 })
            .lean<LeanReading[]>();

        return readings.map((r) => this.mapToModel(r));
    }

    public async findLatestReadingByStationId(stationId: string): Promise<Reading | null> {
        if (!isValidObjectId(stationId)) {
            return null;
        }
        const reading = await ReadingModel.findOne({
            stationId: new Types.ObjectId(stationId),
        })
            .sort({ createdAt: -1 })
            .lean<LeanReading | null>();

        return reading ? this.mapToModel(reading) : null;
    }

    public async findMetricByStationIdAndDatesBetween(
        stationId: string,
        metric: MetricType,
        startDate: Date,
        endDate?: Date
    ): Promise<ChartDataPointDTO[]> {
        if (!isValidObjectId(stationId)) {
            return [];
        }
        const effectiveEndDate = endDate ?? new Date();

        const readings = await ReadingModel.find({
            stationId: new Types.ObjectId(stationId),
            createdAt: { $gt: startDate, $lte: effectiveEndDate },
        })
            .select({ createdAt: 1, [metric]: 1 })
            .sort({ createdAt: -1 })
            .lean<LeanReading[]>();

        return readings.map((reading) => ({
            createdAt: reading.createdAt,
            value: reading[metric],
        }));
    }
}
