import { Schema, model, Types } from "mongoose";

export interface IReadingDocument {
    stationId: Types.ObjectId;
    temperature: number;
    feelTemperature: number;
    pressure: number;
    humidity: number;
    dewPoint: number;
    windCurrentSpeed: number;
    windGustSpeed: number;
    windDirection: number;
    rainPerHour: number;
    indexUV: number;
    pm25: number;
    pm10: number;
    createdAt: Date;
}

const readingSchema = new Schema<IReadingDocument>(
    {
        stationId: { type: Schema.Types.ObjectId, ref: "Station", required: true, index: true },
        temperature: { type: Number, required: true },
        feelTemperature: { type: Number, required: true },
        pressure: { type: Number, required: true },
        humidity: { type: Number, required: true },
        dewPoint: { type: Number, required: true },
        windCurrentSpeed: { type: Number, required: true },
        windGustSpeed: { type: Number, required: true },
        windDirection: { type: Number, required: true },
        rainPerHour: { type: Number, required: true },
        indexUV: { type: Number, required: true },
        pm25: { type: Number, required: true },
        pm10: { type: Number, required: true },
    },
    {
        timestamps: { createdAt: true, updatedAt: false },
    }
);

readingSchema.index({ stationId: 1, createdAt: -1 });

export const ReadingModel = model<IReadingDocument>("Reading", readingSchema, "readings");
