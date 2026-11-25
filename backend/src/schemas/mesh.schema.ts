import { Schema, model, Types } from "mongoose";

export interface IMeshDocument {
    name: string;
    description: string;
    ownerId: Types.ObjectId | null;
    createdAt: Date;
    updatedAt: Date;
}

const meshSchema = new Schema<IMeshDocument>(
    {
        name: { type: String, required: true, trim: true },
        description: { type: String, required: true, trim: true },
        ownerId: { type: Schema.Types.ObjectId, ref: "User", default: null, index: true },
    },
    {
        timestamps: true,
    }
);

export const MeshModel = model<IMeshDocument>("Mesh", meshSchema, "mesh");
