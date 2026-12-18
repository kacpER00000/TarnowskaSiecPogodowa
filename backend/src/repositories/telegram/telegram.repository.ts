import type { TelegramSubscription } from "../../models/telegram_subscriptions.model.js";
import type { SubscribeTelegramRequest } from "../../types/types.js";

export type UpdateTelegramSubscriptionDTO = Partial<Omit<TelegramSubscription, "id" | "chatId" | "createdAt">>;

export interface ITelegramRepository {
    findAllActive(): Promise<TelegramSubscription[]>;
    findByChatId(chatId: string): Promise<TelegramSubscription>;
    create(data: SubscribeTelegramRequest): Promise<TelegramSubscription>;
    update(chatId: string, data: UpdateTelegramSubscriptionDTO): Promise<TelegramSubscription>;
    delete(chatId: string): Promise<boolean>;
}
