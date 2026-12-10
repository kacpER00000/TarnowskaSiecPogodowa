import { isValidObjectId, Types } from "mongoose";
import type { IStationRepository, UpdateStationRequest } from "./stations.repository.js";
import type { Station } from "../../models/stations.model.js";
import type { User } from "../../models/users.model.js";
import type { Mesh } from "../../models/mesh.model.js";
import type { AddStationRequest } from "../../types/types.js";
import { StationModel, type IStationDocument } from "../../schemas/stations.schema.js";
import type { IUserDocument } from "../../schemas/users.schema.js";
import type { IMeshDocument } from "../../schemas/mesh.schema.js";

type LeanStation = IStationDocument & { _id: Types.ObjectId };
type PopulatedUserDoc = IUserDocument & { _id: Types.ObjectId };
type PopulatedMeshDoc = Omit<IMeshDocument, "ownerId"> & {
    _id: Types.ObjectId;
    ownerId: PopulatedUserDoc | Types.ObjectId | null;
};
type PopulatedLeanStation = Omit<IStationDocument, "ownerId" | "meshId"> & {
    _id: Types.ObjectId;
    ownerId: PopulatedUserDoc | Types.ObjectId | null;
    meshId: PopulatedMeshDoc | Types.ObjectId | null;
};

const STATION_POPULATE = [
    { path: "ownerId" },
    { path: "meshId", populate: { path: "ownerId" } },
];

function isPopulatedUser(value: PopulatedUserDoc | Types.ObjectId | null): value is PopulatedUserDoc {
    return value !== null && !(value instanceof Types.ObjectId) && "login" in value;
}

function isPopulatedMesh(value: PopulatedMeshDoc | Types.ObjectId | null): value is PopulatedMeshDoc {
    return value !== null && !(value instanceof Types.ObjectId) && "name" in value;
}

export class MongooseStationRepository implements IStationRepository {
    private mapToModel(doc: PopulatedLeanStation): Station {
        let ownerId: string | null = null;
        let owner: User | null = null;

        if (isPopulatedUser(doc.ownerId)) {
            ownerId = doc.ownerId._id.toString();
            owner = {
                id: doc.ownerId._id.toString(),
                email: doc.ownerId.email,
                login: doc.ownerId.login,
                passwordHash: doc.ownerId.passwordHash,
                birthdate: doc.ownerId.birthdate,
                role: doc.ownerId.role,
                active: doc.ownerId.active,
            };
        } else if (doc.ownerId) {
            ownerId = doc.ownerId.toString();
        }

        let meshId: string | null = null;
        let mesh: Mesh | null = null;

        if (isPopulatedMesh(doc.meshId)) {
            meshId = doc.meshId._id.toString();
            let meshOwnerId: string | null = null;
            let meshOwner: User | null = null;
            if (isPopulatedUser(doc.meshId.ownerId)) {
                meshOwnerId = doc.meshId.ownerId._id.toString();
                meshOwner = {
                    id: doc.meshId.ownerId._id.toString(),
                    email: doc.meshId.ownerId.email,
                    login: doc.meshId.ownerId.login,
                    passwordHash: doc.meshId.ownerId.passwordHash,
                    birthdate: doc.meshId.ownerId.birthdate,
                    role: doc.meshId.ownerId.role,
                    active: doc.meshId.ownerId.active,
                };
            } else if (doc.meshId.ownerId) {
                meshOwnerId = doc.meshId.ownerId.toString();
            }

            mesh = {
                id: doc.meshId._id.toString(),
                name: doc.meshId.name,
                description: doc.meshId.description,
                ownerId: meshOwnerId,
                owner: meshOwner,
                createdAt: doc.meshId.createdAt,
                updatedAt: doc.meshId.updatedAt,
            };
        } else if (doc.meshId) {
            meshId = doc.meshId.toString();
        }

        return {
            id: doc._id.toString(),
            name: doc.name,
            lat: doc.lat,
            lng: doc.lng,
            elevation: doc.elevation,
            active: doc.active,
            ownerId,
            meshId,
            owner,
            mesh,
            createdAt: doc.createdAt,
            updatedAt: doc.updatedAt,
        };
    }

    public async create(ownerId: string, data: AddStationRequest): Promise<Station> {
        if (!isValidObjectId(ownerId)) {
            throw new Error("Nieprawidłowy identyfikator właściciela (ownerId).");
        }
        if (!isValidObjectId(data.meshId)) {
            throw new Error("Nieprawidłowy identyfikator sieci mesh (meshId).");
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

        await createdStation.populate(STATION_POPULATE);
        return this.mapToModel(createdStation.toObject() as unknown as PopulatedLeanStation);
    }

    public async delete(ownerId: string | null, id: string): Promise<boolean> {
        if (!isValidObjectId(id)) {
            throw new Error(`Nie znaleziono stacji o ID ${id}.`);
        }
        const station = await StationModel.findById(id).lean<LeanStation | null>();
        if (!station) {
            throw new Error(`Nie znaleziono stacji o ID ${id}.`);
        }
        if (ownerId !== null && station.ownerId?.toString() !== ownerId) {
            throw new Error("Brak uprawnień do edycji tego zasobu.");
        }

        await StationModel.findByIdAndUpdate(id, { $set: { active: false } });
        return true;
    }

    public async findAll(): Promise<Station[]> {
        const stations = await StationModel.find()
            .populate(STATION_POPULATE)
            .lean<PopulatedLeanStation[]>();
        return stations.map((s) => this.mapToModel(s));
    }

    public async findById(id: string): Promise<Station> {
        if (!isValidObjectId(id)) {
            throw new Error(`Nie znaleziono stacji o ID ${id}.`);
        }
        const station = await StationModel.findById(id)
            .populate(STATION_POPULATE)
            .lean<PopulatedLeanStation | null>();
        if (!station) {
            throw new Error(`Nie znaleziono stacji o ID ${id}.`);
        }
        return this.mapToModel(station);
    }

    public async findByOwnerId(ownerId: string): Promise<Station[]> {
        if (!isValidObjectId(ownerId)) {
            return [];
        }
        const stations = await StationModel.find({
            ownerId: new Types.ObjectId(ownerId),
        })
            .populate(STATION_POPULATE)
            .lean<PopulatedLeanStation[]>();
        return stations.map((s) => this.mapToModel(s));
    }

    public async findByMeshId(meshId: string): Promise<Station[]> {
        if (!isValidObjectId(meshId)) {
            return [];
        }
        const stations = await StationModel.find({
            meshId: new Types.ObjectId(meshId),
        })
            .populate(STATION_POPULATE)
            .lean<PopulatedLeanStation[]>();
        return stations.map((s) => this.mapToModel(s));
    }

    public async update(ownerId: string | null, id: string, data: UpdateStationRequest): Promise<Station> {
        if (!isValidObjectId(id)) {
            throw new Error(`Nie znaleziono stacji o ID ${id}.`);
        }
        const station = await StationModel.findById(id).lean<LeanStation | null>();
        if (!station) {
            throw new Error(`Nie znaleziono stacji o ID ${id}.`);
        }
        if (ownerId !== null && station.ownerId?.toString() !== ownerId) {
            throw new Error("Brak uprawnień do edycji tego zasobu.");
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
                    throw new Error("Nieprawidłowy identyfikator właściciela (ownerId).");
                }
                updatePayload.ownerId = new Types.ObjectId(data.ownerId);
            }
        }

        if (data.meshId !== undefined) {
            if (data.meshId === null) {
                updatePayload.meshId = null;
            } else {
                if (!isValidObjectId(data.meshId)) {
                    throw new Error("Nieprawidłowy identyfikator sieci mesh (meshId).");
                }
                updatePayload.meshId = new Types.ObjectId(data.meshId);
            }
        }

        const updatedStation = await StationModel.findByIdAndUpdate(
            id,
            { $set: updatePayload },
            { new: true }
        )
            .populate(STATION_POPULATE)
            .lean<PopulatedLeanStation | null>();

        if (!updatedStation) {
            throw new Error(`Nie znaleziono stacji o ID ${id}.`);
        }
        return this.mapToModel(updatedStation);
    }
}
