import { isValidObjectId, Types } from "mongoose";
import type { IStationRepository, UpdateStationRequest } from "./stations.repository.js";
import type { Station } from "../../models/stations.model.js";
import type { AddStationRequest } from "../../types/types.js";
import { StationModel, type IStationDocument } from "../../schemas/stations.schema.js";

type LeanStation = IStationDocument & { _id: Types.ObjectId };

export class MongooseStationRepository implements IStationRepository {
    private mapToModel(doc: LeanStation): Station {
        return {
            id: doc._id.toString(),
            name: doc.name,
            lat: doc.lat,
            lng: doc.lng,
            elevation: doc.elevation,
            active: doc.active,
            ownerId: doc.ownerId ? doc.ownerId.toString() : null,
            meshId: doc.meshId ? doc.meshId.toString() : null,
            createdAt: doc.createdAt,
            updatedAt: doc.updatedAt,
        };
    }

    public async create(ownerId: string, data: AddStationRequest): Promise<Station> {
        if (!isValidObjectId(ownerId)) {
            throw new Error("Invalid ownerId.");
        }
        if (!isValidObjectId(data.meshId)) {
            throw new Error("Invalid meshId.");
        }

        const createdStation = await StationModel.create({
            name: data.name,
            lat: data.lat,
            lng: data.lng,
            elevation: data.elevation,
            active: false,
            ownerId: new Types.ObjectId(ownerId),
            meshId: new Types.ObjectId(data.meshId),
        });

        return this.mapToModel(createdStation.toObject());
    }

    public async delete(ownerId: string | null, id: string): Promise<boolean> {
        if (!isValidObjectId(id)) {
            throw new Error(`Station ${id} not found`);
        }
        const station = await StationModel.findById(id).lean<LeanStation | null>();
        if (!station) {
            throw new Error(`Station ${id} not found`);
        }
        if (ownerId !== null && station.ownerId?.toString() !== ownerId) {
            throw new Error("You are not allowed to edit this resource.");
        }

        await StationModel.findByIdAndUpdate(id, { $set: { active: false } });
        return true;
    }

    public async findAll(): Promise<Station[]> {
        const stations = await StationModel.find().lean<LeanStation[]>();
        return stations.map((s) => this.mapToModel(s));
    }

    public async findById(id: string): Promise<Station> {
        if (!isValidObjectId(id)) {
            throw new Error(`Station ${id} not found`);
        }
        const station = await StationModel.findById(id).lean<LeanStation | null>();
        if (!station) {
            throw new Error(`Station ${id} not found`);
        }
        return this.mapToModel(station);
    }

    public async findByOwnerId(ownerId: string): Promise<Station[]> {
        if (!isValidObjectId(ownerId)) {
            return [];
        }
        const stations = await StationModel.find({
            ownerId: new Types.ObjectId(ownerId),
        }).lean<LeanStation[]>();
        return stations.map((s) => this.mapToModel(s));
    }

    public async findByMeshId(meshId: string): Promise<Station[]> {
        if (!isValidObjectId(meshId)) {
            return [];
        }
        const stations = await StationModel.find({
            meshId: new Types.ObjectId(meshId),
        }).lean<LeanStation[]>();
        return stations.map((s) => this.mapToModel(s));
    }

    public async update(ownerId: string | null, id: string, data: UpdateStationRequest): Promise<Station> {
        if (!isValidObjectId(id)) {
            throw new Error(`Station ${id} not found`);
        }
        const station = await StationModel.findById(id).lean<LeanStation | null>();
        if (!station) {
            throw new Error(`Station ${id} not found`);
        }
        if (ownerId !== null && station.ownerId?.toString() !== ownerId) {
            throw new Error("You are not allowed to edit this resource.");
        }

        const updatePayload: Partial<IStationDocument> = {};
        if (data.name !== undefined) updatePayload.name = data.name;
        if (data.lat !== undefined) updatePayload.lat = data.lat;
        if (data.lng !== undefined) updatePayload.lng = data.lng;
        if (data.elevation !== undefined) updatePayload.elevation = data.elevation;
        if (data.active !== undefined) updatePayload.active = data.active;

        if (data.ownerId !== undefined) {
            if (data.ownerId === null) {
                updatePayload.ownerId = null;
            } else {
                if (!isValidObjectId(data.ownerId)) {
                    throw new Error("Invalid ownerId.");
                }
                updatePayload.ownerId = new Types.ObjectId(data.ownerId);
            }
        }

        if (data.meshId !== undefined) {
            if (data.meshId === null) {
                updatePayload.meshId = null;
            } else {
                if (!isValidObjectId(data.meshId)) {
                    throw new Error("Invalid meshId.");
                }
                updatePayload.meshId = new Types.ObjectId(data.meshId);
            }
        }

        const updatedStation = await StationModel.findByIdAndUpdate(
            id,
            { $set: updatePayload },
            { new: true }
        ).lean<LeanStation | null>();

        if (!updatedStation) {
            throw new Error(`Station ${id} not found`);
        }
        return this.mapToModel(updatedStation);
    }
}
