import { isValidObjectId, Types } from "mongoose";
import type { IMeshRepository } from "./mesh.repository.js";
import type { Mesh } from "../../models/mesh.model.js";
import type { User } from "../../models/users.model.js";
import type { CreateMeshRequest, UpdateMeshRequest } from "../../types/types.js";
import { MeshModel, type IMeshDocument } from "../../schemas/mesh.schema.js";
import type { IUserDocument } from "../../schemas/users.schema.js";

type LeanMesh = IMeshDocument & { _id: Types.ObjectId };
type PopulatedUserDoc = IUserDocument & { _id: Types.ObjectId };
type PopulatedLeanMesh = Omit<IMeshDocument, "ownerId"> & {
    _id: Types.ObjectId;
    ownerId: PopulatedUserDoc | Types.ObjectId | null;
};

function isPopulatedUser(
    value: PopulatedUserDoc | Types.ObjectId | null
): value is PopulatedUserDoc {
    return value !== null && !(value instanceof Types.ObjectId) && "login" in value;
}

export class MongooseMeshRepository implements IMeshRepository {
    private mapToModel(doc: PopulatedLeanMesh): Mesh {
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

        return {
            id: doc._id.toString(),
            name: doc.name,
            description: doc.description,
            ownerId,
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
        await createdMesh.populate("ownerId");
        return this.mapToModel(createdMesh.toObject() as unknown as PopulatedLeanMesh);
    }

    public async delete(ownerId: string | null, id: string): Promise<boolean> {
        if (!isValidObjectId(id)) {
            throw new Error("Sieć mesh nie istnieje.");
        }
        const mesh = await MeshModel.findById(id).lean<LeanMesh | null>();
        if (!mesh) {
            throw new Error("Sieć mesh nie istnieje.");
        }
        if (ownerId !== null && mesh.ownerId?.toString() !== ownerId) {
            throw new Error("Brak uprawnień do edycji tego zasobu.");
        }
        await MeshModel.findByIdAndDelete(id);
        return true;
    }

    public async findAll(): Promise<Mesh[]> {
        const meshes = await MeshModel.find()
            .populate("ownerId")
            .lean<PopulatedLeanMesh[]>();
        return meshes.map((m) => this.mapToModel(m));
    }

    public async findById(id: string): Promise<Mesh> {
        if (!isValidObjectId(id)) {
            throw new Error("Sieć mesh nie istnieje.");
        }
        const mesh = await MeshModel.findById(id)
            .populate("ownerId")
            .lean<PopulatedLeanMesh | null>();
        if (!mesh) {
            throw new Error("Sieć mesh nie istnieje.");
        }
        return this.mapToModel(mesh);
    }

    public async update(ownerId: string | null, id: string, data: UpdateMeshRequest): Promise<Mesh> {
        if (!isValidObjectId(id)) {
            throw new Error("Sieć mesh nie istnieje.");
        }
        const mesh = await MeshModel.findById(id).lean<LeanMesh | null>();
        if (!mesh) {
            throw new Error("Sieć mesh nie istnieje.");
        }
        if (ownerId !== null && mesh.ownerId?.toString() !== ownerId) {
            throw new Error("Brak uprawnień do edycji tego zasobu.");
        }

        const updatedMesh = await MeshModel.findByIdAndUpdate(
            id,
            { $set: data },
            { new: true }
        )
            .populate("ownerId")
            .lean<PopulatedLeanMesh | null>();

        if (!updatedMesh) {
            throw new Error("Sieć mesh nie istnieje.");
        }
        return this.mapToModel(updatedMesh);
    }
}
