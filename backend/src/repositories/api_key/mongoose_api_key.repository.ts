import { isValidObjectId, Types } from "mongoose";
import { compare, genSalt, hash } from "bcryptjs";
import { add } from "date-fns";
import type { IApiKeyRepository, UpdateApiKeyDTO } from "./api_keys.repository.js";
import type { ApiKey } from "../../models/api_keys.model.js";
import type { FirstApiKey } from "../../types/types.js";
import { ApiKeyModel, type IApiKeyDocument } from "../../schemas/api_keys.schema.js";
import { generateApiKey } from "../../utils/generate_api_key.js";

type LeanApiKey = IApiKeyDocument & { _id: Types.ObjectId };

export class MongooseApiKeyRepository implements IApiKeyRepository {
    private mapToModel(doc: LeanApiKey): ApiKey {
        return {
            id: doc._id.toString(),
            keyHash: doc.keyHash,
            stationId: doc.stationId ? doc.stationId.toString() : null,
            userId: doc.userId.toString(),
            createdAt: doc.createdAt,
            expiresAt: doc.expiresAt,
            revokedAt: doc.revokedAt,
            lastUsedAt: doc.lastUsedAt,
        };
    }

    public async create(ownerId: string): Promise<FirstApiKey> {
        if (!isValidObjectId(ownerId)) {
            throw new Error("Nieprawidłowy identyfikator właściciela (ownerId).");
        }

        const apiKey = generateApiKey();
        const salt = await genSalt(10);
        const hashedApiKey = await hash(apiKey, salt);

        const created = await ApiKeyModel.create({
            keyHash: hashedApiKey,
            stationId: null,
            userId: new Types.ObjectId(ownerId),
            expiresAt: add(new Date(), { months: 3 }),
            revokedAt: null,
            lastUsedAt: new Date(),
        });

        return {
            ...this.mapToModel(created.toObject()),
            apiKey,
        };
    }

    public async delete(ownerId: string, id: string): Promise<boolean> {
        if (!isValidObjectId(id)) {
            throw new Error("Nie znaleziono klucza API.");
        }
        const apiKeyEntry = await ApiKeyModel.findById(id).lean<LeanApiKey | null>();
        if (!apiKeyEntry) {
            throw new Error("Nie znaleziono klucza API.");
        }
        if (apiKeyEntry.userId.toString() !== ownerId) {
            throw new Error("Brak uprawnień do edycji tego zasobu.");
        }

        await ApiKeyModel.findByIdAndUpdate(id, {
            $set: { revokedAt: new Date(), stationId: null },
        });
        return true;
    }

    public async hardDelete(id: string): Promise<boolean> {
        if (!isValidObjectId(id)) {
            return false;
        }
        const deleted = await ApiKeyModel.findByIdAndDelete(id).lean();
        return Boolean(deleted);
    }

    public async findAll(): Promise<ApiKey[]> {
        const apiKeys = await ApiKeyModel.find().lean<LeanApiKey[]>();
        return apiKeys.map((k) => this.mapToModel(k));
    }

    public async findById(id: string): Promise<ApiKey> {
        if (!isValidObjectId(id)) {
            throw new Error("Nie znaleziono klucza API.");
        }
        const apiKey = await ApiKeyModel.findById(id).lean<LeanApiKey | null>();
        if (!apiKey) {
            throw new Error("Nie znaleziono klucza API.");
        }
        return this.mapToModel(apiKey);
    }

    public async findByApiKey(apiKey: string): Promise<ApiKey> {
        const apiKeys = await ApiKeyModel.find().lean<LeanApiKey[]>();
        for (const k of apiKeys) {
            const isMatch = await compare(apiKey, k.keyHash);
            if (isMatch) {
                return this.mapToModel(k);
            }
        }
        throw new Error("Api key not found");
    }

    public async findByStationId(stationId: string): Promise<ApiKey[]> {
        if (!isValidObjectId(stationId)) {
            return [];
        }
        const apiKeys = await ApiKeyModel.find({
            stationId: new Types.ObjectId(stationId),
        }).lean<LeanApiKey[]>();
        return apiKeys.map((k) => this.mapToModel(k));
    }

    public async findByUserId(userId: string): Promise<ApiKey[]> {
        if (!isValidObjectId(userId)) {
            return [];
        }
        const apiKeys = await ApiKeyModel.find({
            userId: new Types.ObjectId(userId),
        }).lean<LeanApiKey[]>();
        return apiKeys.map((k) => this.mapToModel(k));
    }

    public async update(ownerId: string, id: string, data: UpdateApiKeyDTO): Promise<ApiKey> {
        if (!isValidObjectId(id)) {
            throw new Error("Nie znaleziono klucza API.");
        }
        const apiKey = await ApiKeyModel.findById(id).lean<LeanApiKey | null>();
        if (!apiKey) {
            throw new Error("Nie znaleziono klucza API.");
        }
        if (apiKey.userId.toString() !== ownerId) {
            throw new Error("Brak uprawnień do edycji tego zasobu.");
        }

        const updatePayload: Partial<IApiKeyDocument> = {};
        if (data.keyHash !== undefined) updatePayload.keyHash = data.keyHash;
        if (data.expiresAt !== undefined) updatePayload.expiresAt = data.expiresAt;
        if (data.revokedAt !== undefined) updatePayload.revokedAt = data.revokedAt;
        if (data.lastUsedAt !== undefined) updatePayload.lastUsedAt = data.lastUsedAt;

        if (data.stationId !== undefined) {
            if (data.stationId === null) {
                updatePayload.stationId = null;
            } else {
                if (!isValidObjectId(data.stationId)) {
                    throw new Error("Nieprawidłowy identyfikator stacji (stationId).");
                }
                updatePayload.stationId = new Types.ObjectId(data.stationId);
            }
        }

        if (data.userId !== undefined) {
            if (!isValidObjectId(data.userId)) {
                throw new Error("Nieprawidłowy identyfikator użytkownika (userId).");
            }
            updatePayload.userId = new Types.ObjectId(data.userId);
        }

        const updatedApiKey = await ApiKeyModel.findByIdAndUpdate(
            id,
            { $set: updatePayload },
            { new: true }
        ).lean<LeanApiKey | null>();

        if (!updatedApiKey) {
            throw new Error("Nie znaleziono klucza API.");
        }
        return this.mapToModel(updatedApiKey);
    }
}
