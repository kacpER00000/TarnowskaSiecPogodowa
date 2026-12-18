import type {
    ITelegramRepository,
    UpdateTelegramSubscriptionDTO,
} from "../repositories/telegram/telegram.repository.js";
import type { TelegramSubscription } from "../models/telegram_subscriptions.model.js";
import type { SubscribeTelegramRequest, TelegramSubscriptionDTO } from "../types/types.js";

export class TelegramService {
    constructor(private readonly telegramRepository: ITelegramRepository) {}

    private mapToDTO(subscription: TelegramSubscription): TelegramSubscriptionDTO {
        return {
            id: subscription.id,
            chatId: subscription.chatId,
            intervalMinutes: subscription.intervalMinutes,
            active: subscription.active,
            ...(subscription.lastSentAt && { lastSentAt: subscription.lastSentAt }),
            createdAt: subscription.createdAt,
        };
    }

    public async subscribe(subscribeData: SubscribeTelegramRequest): Promise<TelegramSubscriptionDTO> {
        if (subscribeData.intervalMinutes <= 0) {
            throw new Error("Interwał w minutach musi być większy niż 0.");
        }
        const subscription = await this.telegramRepository.create(subscribeData);
        return this.mapToDTO(subscription);
    }

    public async getAllActive(): Promise<TelegramSubscriptionDTO[]> {
        const subscriptions = await this.telegramRepository.findAllActive();
        return subscriptions.map((subscription) => this.mapToDTO(subscription));
    }

    public async update(chatId: string, updateData: UpdateTelegramSubscriptionDTO): Promise<TelegramSubscriptionDTO> {
        if (updateData.intervalMinutes !== undefined && updateData.intervalMinutes <= 0) {
            throw new Error("Interwał w minutach musi być większy niż 0.");
        }
        const updatedSubscription = await this.telegramRepository.update(chatId, updateData);
        return this.mapToDTO(updatedSubscription);
    }

    public async unsubscribe(chatId: string): Promise<boolean> {
        return await this.telegramRepository.delete(chatId);
    }
}
