import type { TelegramSubscription } from '../../models/telegram_subscriptions.model.js';

export type SubscribeTelegramDTO = Omit<TelegramSubscription, 'id' | 'createdAt'>;
export type UpdateTelegramSubscriptionDTO = Partial<Omit<TelegramSubscription, 'id' | 'createdAt'>>;

export interface ITelegramRepository {
    findAll(): Promise<TelegramSubscription[]>;
    findById(id: string): Promise<TelegramSubscription | null>;
    findByUserId(userId: string): Promise<TelegramSubscription[]>;
    findByChatId(chatId: string): Promise<TelegramSubscription | null>;
    create(data: SubscribeTelegramDTO): Promise<TelegramSubscription>;
    update(id: string, data: UpdateTelegramSubscriptionDTO): Promise<TelegramSubscription | null>;
    delete(id: string): Promise<boolean>;
}
