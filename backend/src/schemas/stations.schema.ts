import { Schema, model, Types } from "mongoose";

export interface IStationDocument {
    name: string;
    lat: number;
    lng: number;
    elevation: number;
    active: boolean;
    ownerId: Types.ObjectId | null;
    meshId: Types.ObjectId | null;
    createdAt: Date;
    updatedAt: Date;
}

const stationSchema = new Schema<IStationDocument>(
    {
        name: { type: String, required: true, trim: true },
        lat: { type: Number, required: true },
        lng: { type: Number, required: true },
        elevation: { type: Number, required: true },
        active: { type: Boolean, required: true, default: false },
        ownerId: { type: Schema.Types.ObjectId, ref: "User", default: null, index: true },
        meshId: { type: Schema.Types.ObjectId, ref: "Mesh", default: null, index: true },
    },
    {
        timestamps: true,
    }
);

export const StationModel = model<IStationDocument>("Station", stationSchema, "stations");
