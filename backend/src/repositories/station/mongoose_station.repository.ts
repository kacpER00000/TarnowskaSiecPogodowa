import { isValidObjectId, Types, type PipelineStage } from "mongoose";
import type { IStationRepository, UpdateStationDTO } from "./stations.repository.js";
import type { Station } from "../../models/stations.model.js";
import type { PublicUser } from "../../models/users.model.js";
import type { Mesh } from "../../models/mesh.model.js";
import type { AddStationRequest } from "../../types/types.js";
import { StationModel, type IStationDocument } from "../../schemas/stations.schema.js";
import type { IUserDocument } from "../../schemas/users.schema.js";
import type { IMeshDocument } from "../../schemas/mesh.schema.js";

type AggregatedUser = Omit<IUserDocument, "passwordHash"> & {
    _id: Types.ObjectId;
};

type AggregatedMesh = IMeshDocument & {
    _id: Types.ObjectId;
    owner?: AggregatedUser;
};

type AggregatedStation = IStationDocument & {
    _id: Types.ObjectId;
    owner?: AggregatedUser;
    mesh?: AggregatedMesh;
};

const STATION_LOOKUP_PIPELINE: PipelineStage[] = [
    {
        $lookup: {
            from: "users",
            localField: "ownerId",
            foreignField: "_id",
            pipeline: [{ $project: { passwordHash: 0 } }],
            as: "owner",
        },
    },
    {
        $unwind: {
            path: "$owner",
            preserveNullAndEmptyArrays: true,
        },
    },
    {
        $lookup: {
            from: "mesh",
            localField: "meshId",
            foreignField: "_id",
            pipeline: [
                {
                    $lookup: {
                        from: "users",
                        localField: "ownerId",
                        foreignField: "_id",
                        pipeline: [{ $project: { passwordHash: 0 } }],
                        as: "owner",
                    },
                },
                {
                    $unwind: {
                        path: "$owner",
                        preserveNullAndEmptyArrays: true,
                    },
                },
            ],
            as: "mesh",
        },
    },
    {
        $unwind: {
            path: "$mesh",
            preserveNullAndEmptyArrays: true,
        },
    },
];

export class MongooseStationRepository implements IStationRepository {

    private mapToModel(doc: AggregatedStation): Station {
        const owner: PublicUser | null = doc.owner
        ? {
              id: doc.owner._id.toString(),
              email: doc.owner.email,
              login: doc.owner.login,
              birthdate: doc.owner.birthdate,
              role: doc.owner.role,
              active: doc.owner.active,
          }
        : null;

        const meshOwner: PublicUser | null = doc.mesh?.owner
            ? {
                id: doc.mesh.owner._id.toString(),
                email: doc.mesh.owner.email,
                login: doc.mesh.owner.login,
                birthdate: doc.mesh.owner.birthdate,
                role: doc.mesh.owner.role,
                active: doc.mesh.owner.active,
            }
            : null;

        const mesh: Mesh | null = doc.mesh
            ? {
                id: doc.mesh._id.toString(),
                name: doc.mesh.name,
                description: doc.mesh.description,
                ownerId: doc.mesh.ownerId ? doc.mesh.ownerId.toString() : null,
                owner: meshOwner,
                createdAt: doc.mesh.createdAt,
                updatedAt: doc.mesh.updatedAt,
            }
            : null;

        return {
            id: doc._id.toString(),
            name: doc.name,
            lat: doc.lat,
            lng: doc.lng,
            elevation: doc.elevation,
            active: doc.active,
            ownerId: doc.ownerId ? doc.ownerId.toString() : null,
            meshId: doc.meshId ? doc.meshId.toString() : null,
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

        return this.findById(createdStation._id.toString());
    }

    public async delete(ownerId: string | null, id: string): Promise<boolean> {
        if (!isValidObjectId(id)) {
            throw new Error(`Nie znaleziono stacji o ID ${id}.`);
        }
        const station = await this.findById(id);
        if (!station) {
            throw new Error(`Nie znaleziono stacji o ID ${id}.`);
        }
        if (ownerId !== null && station.ownerId?.toString() !== ownerId) {
            throw new Error("Brak uprawnień do edycji tego zasobu.");
        }

        const result = await StationModel.updateOne({ _id: new Types.ObjectId(id) }, { $set: { active: false } });
        return result.matchedCount > 0;
    }

    public async findAll(): Promise<Station[]> {
        const stations = await StationModel.aggregate<AggregatedStation>(STATION_LOOKUP_PIPELINE);
        return stations.map((s) => this.mapToModel(s));
    }

    public async findById(id: string): Promise<Station> {
        if (!isValidObjectId(id)) {
            throw new Error(`Nie znaleziono stacji o ID ${id}.`);
        }
        const [station] = await StationModel.aggregate<AggregatedStation>([
            {
                $match: {
                    _id: new Types.ObjectId(id)
                }
            },
            ...STATION_LOOKUP_PIPELINE
        ]);
        if (!station) {
            throw new Error(`Nie znaleziono stacji o ID ${id}.`);
        }
        return this.mapToModel(station);
    }

    public async findByOwnerId(ownerId: string): Promise<Station[]> {
        if (!isValidObjectId(ownerId)) {
            return [];
        }
        const stations = await StationModel.aggregate<AggregatedStation>([
            {
                $match: {
                    ownerId: new Types.ObjectId(ownerId)
                }
            },
            ...STATION_LOOKUP_PIPELINE
        ]);
        return stations.map((s) => this.mapToModel(s));
    }

    public async findByMeshId(meshId: string): Promise<Station[]> {
        if (!isValidObjectId(meshId)) {
            return [];
        }
        const stations = await StationModel.aggregate<AggregatedStation>([
            {
                $match: {
                    meshId: new Types.ObjectId(meshId)
                }
            },
            ...STATION_LOOKUP_PIPELINE
        ]);
        return stations.map((s) => this.mapToModel(s));
    }

    public async update(ownerId: string | null, id: string, data: UpdateStationDTO): Promise<Station> {
        if (!isValidObjectId(id)) {
            throw new Error(`Nie znaleziono stacji o ID ${id}.`);
        }
        const station = await this.findById(id);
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

        const result = await StationModel.updateOne(
            { _id: new Types.ObjectId(id) },
            { $set: updatePayload }
        );

        if (result.matchedCount === 0) {
            throw new Error(`Nie znaleziono stacji o ID ${id}.`);
        }
        
        return this.findById(id);
    }
}
