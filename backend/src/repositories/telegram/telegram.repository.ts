import type { TelegramSubscription } from '../../models/telegram_subscriptions.model.js';

export type SubscribeTelegramDTO = Omit<TelegramSubscription, 'id' | 'createdAt'>;
export type UpdateTelegramSubscriptionDTO = Partial<Omit<TelegramSubscription, 'id' | 'createdAt'>>;

export interface ITelegramRepository {
    findAllActive(): Promise<TelegramSubscription[]>;
    findByChatId(chatId: string): Promise<TelegramSubscription>;
    create(data: SubscribeTelegramDTO): Promise<TelegramSubscription>;
    update(chatId: string, data: UpdateTelegramSubscriptionDTO): Promise<TelegramSubscription>;
    delete(chatId: string): Promise<boolean>;
}
