import { Schema, model, Types } from "mongoose";

export interface IApiKeyDocument {
    keyHash: string;
    stationId: Types.ObjectId | null;
    userId: Types.ObjectId;
    createdAt: Date;
    expiresAt: Date;
    revokedAt: Date | null;
    lastUsedAt: Date;
}

const apiKeySchema = new Schema<IApiKeyDocument>(
    {
        keyHash: { type: String, required: true, unique: true },
        stationId: { type: Schema.Types.ObjectId, ref: "Station", default: null, index: true },
        userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
        expiresAt: { type: Date, required: true },
        revokedAt: { type: Date, default: null },
        lastUsedAt: { type: Date, required: true, default: Date.now },
    },
    {
        timestamps: { createdAt: true, updatedAt: false },
    }
);

export const ApiKeyModel = model<IApiKeyDocument>("ApiKey", apiKeySchema, "api_keys");
