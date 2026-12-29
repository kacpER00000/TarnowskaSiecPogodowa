import { isValidObjectId, Types, type PipelineStage } from "mongoose";
import type { IMeshRepository } from "./mesh.repository.js";
import type { Mesh } from "../../models/mesh.model.js";
import type { PublicUser } from "../../models/users.model.js";
import type { CreateMeshRequest, UpdateMeshRequest } from "../../types/types.js";
import { MeshModel, type IMeshDocument } from "../../schemas/mesh.schema.js";
import type { IUserDocument } from "../../schemas/users.schema.js";

type AggregatedUser = Omit<IUserDocument, 'passwordHash'> & {
    _id: Types.ObjectId,
}

type AggregatedMesh = IMeshDocument & {
    _id: Types.ObjectId,
    owner: AggregatedUser
}

const MESH_LOOKUP_PIPELINE: PipelineStage[] = [
    {
        $lookup: {
            from: 'users',
            localField: 'ownerId',
            foreignField: '_id',
            pipeline: [{ $project: { passwordHash: 0} }],
            as: 'owner'
        }
    },
    {
        $unwind: {
            path: "$owner",
            preserveNullAndEmptyArrays: true
        }
    }
]

export class MongooseMeshRepository implements IMeshRepository {
    
    private mapToModel(doc: AggregatedMesh): Mesh {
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
        
        return {
            id: doc._id.toString(),
            name: doc.name,
            description: doc.description,
            ownerId: doc.ownerId ? doc.ownerId?.toString() : null,
            owner,
            createdAt: doc.createdAt,
            updatedAt: doc.updatedAt,
        };
    }

    public async create(ownerId: string, data: CreateMeshRequest): Promise<Mesh> {
        if (!isValidObjectId(ownerId)) {
            throw new Error("Nieprawidłowy identyfikator właściciela (ownerId).");
        }

        const createdMesh = await MeshModel.create({
            name: data.name,
            description: data.description,
            ownerId: new Types.ObjectId(ownerId),
        });
        
        return this.findById(createdMesh._id.toString());
    }

    public async delete(ownerId: string | null, id: string): Promise<boolean> {
        if (!isValidObjectId(id)) {
            throw new Error("Sieć mesh nie istnieje.");
        }
        const mesh = await this.findById(id);

        if (ownerId !== null && mesh.ownerId?.toString() !== ownerId) {
            throw new Error("Brak uprawnień do edycji tego zasobu.");
        }
        await MeshModel.findByIdAndDelete(id);
        return true;
    }

    public async findAll(): Promise<Mesh[]> {
        const meshes = await MeshModel.aggregate(MESH_LOOKUP_PIPELINE);
        return meshes.map((m) => this.mapToModel(m));
    }

    public async findById(id: string): Promise<Mesh> {
        if (!isValidObjectId(id)) {
            throw new Error("Sieć mesh nie istnieje.");
        }
        const [mesh] = await MeshModel.aggregate<AggregatedMesh>([
            {
                $match: {
                    _id: new Types.ObjectId(id)
                }
            },
            ...MESH_LOOKUP_PIPELINE
        ])
        if (!mesh) {
            throw new Error("Sieć mesh nie istnieje.");
        }
        return this.mapToModel(mesh);
    }

    public async update(ownerId: string | null, id: string, data: UpdateMeshRequest): Promise<Mesh> {
        if (!isValidObjectId(id)) {
            throw new Error("Sieć mesh nie istnieje.");
        }
        const mesh = await this.findById(id);

        if (ownerId !== null && mesh.ownerId?.toString() !== ownerId) {
            throw new Error("Brak uprawnień do edycji tego zasobu.");
        }

        const updatePayload: Partial<IMeshDocument> = {};
        if(data.name !== undefined) updatePayload.name = data.name;
        if(data.description !== undefined) updatePayload.description = data.description;

        const result = await MeshModel.updateOne({ _id: new Types.ObjectId(id) }, { $set: updatePayload });

        if(result.matchedCount === 0){
            throw new Error(`Nie znaleziono sieci mesh o ID ${id}.`);
        }

        return this.findById(id);
    }
}
