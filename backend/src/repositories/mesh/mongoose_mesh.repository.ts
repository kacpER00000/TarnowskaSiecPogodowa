import { isValidObjectId, Types } from "mongoose";
import type { IMeshRepository } from "./mesh.repository.js";
import type { Mesh } from "../../models/mesh.model.js";
import type { CreateMeshRequest, UpdateMeshRequest } from "../../types/types.js";
import { MeshModel, type IMeshDocument } from "../../schemas/mesh.schema.js";

type LeanMesh = IMeshDocument & { _id: Types.ObjectId };

export class MongooseMeshRepository implements IMeshRepository {
    private mapToModel(doc: LeanMesh): Mesh {
        return {
            id: doc._id.toString(),
            name: doc.name,
            description: doc.description,
            ownerId: doc.ownerId ? doc.ownerId.toString() : null,
            createdAt: doc.createdAt,
            updatedAt: doc.updatedAt,
        };
    }

    public async create(ownerId: string, data: CreateMeshRequest): Promise<Mesh> {
        if (!isValidObjectId(ownerId)) {
            throw new Error("Invalid ownerId.");
        }
        const createdMesh = await MeshModel.create({
            name: data.name,
            description: data.description,
            ownerId: new Types.ObjectId(ownerId),
        });
        return this.mapToModel(createdMesh.toObject());
    }

    public async delete(ownerId: string | null, id: string): Promise<boolean> {
        if (!isValidObjectId(id)) {
            throw new Error("Mesh does not exist.");
        }
        const mesh = await MeshModel.findById(id).lean<LeanMesh | null>();
        if (!mesh) {
            throw new Error("Mesh does not exist.");
        }
        if (ownerId !== null && mesh.ownerId?.toString() !== ownerId) {
            throw new Error("You are not allowed to edit this resource.");
        }
        await MeshModel.findByIdAndDelete(id);
        return true;
    }

    public async findAll(): Promise<Mesh[]> {
        const meshes = await MeshModel.find().lean<LeanMesh[]>();
        return meshes.map((m) => this.mapToModel(m));
    }

    public async findById(id: string): Promise<Mesh> {
        if (!isValidObjectId(id)) {
            throw new Error("Mesh does not exist.");
        }
        const mesh = await MeshModel.findById(id).lean<LeanMesh | null>();
        if (!mesh) {
            throw new Error("Mesh does not exist.");
        }
        return this.mapToModel(mesh);
    }

    public async update(ownerId: string | null, id: string, data: UpdateMeshRequest): Promise<Mesh> {
        if (!isValidObjectId(id)) {
            throw new Error("Mesh does not exist.");
        }
        const mesh = await MeshModel.findById(id).lean<LeanMesh | null>();
        if (!mesh) {
            throw new Error("Mesh does not exist.");
        }
        if (ownerId !== null && mesh.ownerId?.toString() !== ownerId) {
            throw new Error("You are not allowed to edit this resource.");
        }

        const updatedMesh = await MeshModel.findByIdAndUpdate(
            id,
            { $set: data },
            { new: true }
        ).lean<LeanMesh | null>();

        if (!updatedMesh) {
            throw new Error("Mesh does not exist.");
        }
        return this.mapToModel(updatedMesh);
    }
}
