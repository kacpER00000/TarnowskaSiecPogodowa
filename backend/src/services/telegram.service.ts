import type {
    ITelegramRepository,
    SubscribeTelegramDTO,
    UpdateTelegramSubscriptionDTO,
} from "../repositories/telegram/telegram.repository.js";
import type { IUserRepository } from "../repositories/user/users.repository.js";
import type { TelegramSubscription } from "../models/telegram_subscriptions.model.js";
import type { TelegramSubscriptionDTO } from "../types/types.js";

export class TelegramService {
    constructor(
        private readonly telegramRepository: ITelegramRepository,
        private readonly userRepository: IUserRepository
    ) {}

    private mapToDTO(subscription: TelegramSubscription): TelegramSubscriptionDTO {
        return {
            id: subscription.id,
            userId: subscription.userId,
            chatId: subscription.chatId,
            intervalMinutes: subscription.intervalMinutes,
            active: subscription.active,
            ...(subscription.lastSentAt && { lastSentAt: subscription.lastSentAt }),
            createdAt: subscription.createdAt,
        };
    }

    public async subscribe(subscribeData: SubscribeTelegramDTO): Promise<TelegramSubscriptionDTO> {
        try {
            await this.userRepository.findById(subscribeData.userId);
            if (subscribeData.intervalMinutes <= 0) {
                throw new Error("Interval in minutes must be greater than 0.");
            }
            const subscription = await this.telegramRepository.create(subscribeData);
            return this.mapToDTO(subscription);
        } catch (error) {
            throw error;
        }
    }

    public async getAllActive(): Promise<TelegramSubscriptionDTO[]> {
        try {
            const subscriptions = await this.telegramRepository.findAllActive();
            return subscriptions.map((subscription) => this.mapToDTO(subscription));
        } catch (error) {
            throw error;
        }
    }

    public async getByChatId(chatId: string): Promise<TelegramSubscriptionDTO> {
        try {
            const subscription = await this.telegramRepository.findByChatId(chatId);
            return this.mapToDTO(subscription);
        } catch (error) {
            throw error;
        }
    }

    public async update(chatId: string, updateData: UpdateTelegramSubscriptionDTO): Promise<TelegramSubscriptionDTO> {
        try {
            if (updateData.intervalMinutes !== undefined && updateData.intervalMinutes <= 0) {
                throw new Error("Interval in minutes must be greater than 0.");
            }
            const updatedSubscription = await this.telegramRepository.update(chatId, updateData);
            return this.mapToDTO(updatedSubscription);
        } catch (error) {
            throw error;
        }
    }

    public async unsubscribe(chatId: string): Promise<boolean> {
        try {
            return await this.telegramRepository.delete(chatId);
        } catch (error) {
            throw error;
        }
    }
}
