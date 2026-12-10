import type { Types } from "mongoose";
import type { ITelegramRepository, UpdateTelegramSubscriptionDTO } from "./telegram.repository.js";
import type { TelegramSubscription } from "../../models/telegram_subscriptions.model.js";
import type { SubscribeTelegramRequest } from "../../types/types.js";
import {
    TelegramSubscriptionModel,
    type ITelegramSubscriptionDocument,
} from "../../schemas/telegram_subscriptions.schema.js";

type LeanTelegramSubscription = ITelegramSubscriptionDocument & { _id: Types.ObjectId };

export class MongooseTelegramRepository implements ITelegramRepository {
    private mapToModel(doc: LeanTelegramSubscription): TelegramSubscription {
        return {
            id: doc._id.toString(),
            chatId: doc.chatId,
            intervalMinutes: doc.intervalMinutes,
            active: doc.active,
            ...(doc.lastSentAt && { lastSentAt: doc.lastSentAt }),
            createdAt: doc.createdAt,
        };
    }

    public async create(data: SubscribeTelegramRequest): Promise<TelegramSubscription> {
        const existing = await TelegramSubscriptionModel.findOne({
            chatId: data.chatId,
        }).lean<LeanTelegramSubscription | null>();

        if (existing) {
            if (existing.active) {
                throw new Error("Ten czat jest już zasubskrybowany.");
            }
            const reactivated = await TelegramSubscriptionModel.findByIdAndUpdate(
                existing._id,
                { $set: { active: true, intervalMinutes: data.intervalMinutes } },
                { new: true }
            ).lean<LeanTelegramSubscription | null>();

            if (!reactivated) {
                throw new Error(`Nie znaleziono czatu ${data.chatId}.`);
            }
            return this.mapToModel(reactivated);
        }

        const created = await TelegramSubscriptionModel.create({
            chatId: data.chatId,
            intervalMinutes: data.intervalMinutes,
            active: true,
        });

        return this.mapToModel(created.toObject());
    }

    public async delete(chatId: string): Promise<boolean> {
        const existing = await TelegramSubscriptionModel.findOne({
            chatId,
            active: true,
        }).lean<LeanTelegramSubscription | null>();

        if (!existing) {
            throw new Error("Nie znaleziono aktywnej subskrypcji dla tego czatu.");
        }

        await TelegramSubscriptionModel.findByIdAndUpdate(existing._id, {
            $set: { active: false },
        });
        return true;
    }

    public async findAllActive(): Promise<TelegramSubscription[]> {
        const subscriptions = await TelegramSubscriptionModel.find({
            active: true,
        }).lean<LeanTelegramSubscription[]>();
        return subscriptions.map((s) => this.mapToModel(s));
    }

    public async findByChatId(chatId: string): Promise<TelegramSubscription> {
        const subscription = await TelegramSubscriptionModel.findOne({
            chatId,
        }).lean<LeanTelegramSubscription | null>();

        if (!subscription) {
            throw new Error(`Nie znaleziono czatu ${chatId}.`);
        }
        return this.mapToModel(subscription);
    }

    public async update(
        chatId: string,
        data: UpdateTelegramSubscriptionDTO
    ): Promise<TelegramSubscription> {
        const updated = await TelegramSubscriptionModel.findOneAndUpdate(
            { chatId },
            { $set: data },
            { new: true }
        ).lean<LeanTelegramSubscription | null>();

        if (!updated) {
            throw new Error(`Nie znaleziono czatu ${chatId}.`);
        }
        return this.mapToModel(updated);
    }
}
