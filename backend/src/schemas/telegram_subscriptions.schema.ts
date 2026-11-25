import { Schema, model } from "mongoose";

export interface ITelegramSubscriptionDocument {
    chatId: string;
    intervalMinutes: number;
    active: boolean;
    lastSentAt?: Date;
    createdAt: Date;
}

const telegramSubscriptionSchema = new Schema<ITelegramSubscriptionDocument>(
    {
        chatId: { type: String, required: true, unique: true, trim: true },
        intervalMinutes: { type: Number, required: true },
        active: { type: Boolean, required: true, default: true },
        lastSentAt: { type: Date, required: false },
    },
    {
        timestamps: { createdAt: true, updatedAt: false },
    }
);

export const TelegramSubscriptionModel = model<ITelegramSubscriptionDocument>(
    "TelegramSubscription",
    telegramSubscriptionSchema,
    "telegram_subscriptions"
);
