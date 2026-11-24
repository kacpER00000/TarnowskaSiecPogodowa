import type { ITelegramRepository, UpdateTelegramSubscriptionDTO } from "./telegram.repository.js";
import type { TelegramSubscription } from "../../models/telegram_subscriptions.model.js";
import type {SubscribeTelegramRequest} from "../../types/types.js";

export class MockTelegramRepository implements ITelegramRepository {
    private static numOfSubscriptions = 0;

    constructor(private subscriptions: TelegramSubscription[] = []) {
    }

    create(data: SubscribeTelegramRequest): Promise<TelegramSubscription> {
        const foundSubscription = this.subscriptions.find((sub) => sub.chatId === data.chatId);
        if (foundSubscription) {
            if (foundSubscription.active) {
                throw new Error("You are already subscribed.");
            }
            const reactivated: TelegramSubscription = {
                ...foundSubscription,
                intervalMinutes: data.intervalMinutes,
                active: true,
            };
            this.subscriptions = this.subscriptions.map((s) => s.id === reactivated.id ? reactivated : s);
            return Promise.resolve(reactivated);
        }
        MockTelegramRepository.numOfSubscriptions++;
        const subscription: TelegramSubscription = {
            id: MockTelegramRepository.numOfSubscriptions.toString(),
            ...data,
            active: true,
            createdAt: new Date(),
        };
        this.subscriptions.push(subscription);
        return Promise.resolve(subscription);
    }

    delete(chatId: string): Promise<boolean> {
        const subscription: TelegramSubscription | undefined = this.subscriptions.find((s) => s.chatId === chatId);
        if (!subscription || !subscription.active) {
            throw new Error("Active subscription for this chat was not found.");
        }
        const updatedSubscription = { ...subscription, active: false };
        this.subscriptions = this.subscriptions.map((s) => s.id === updatedSubscription.id ? updatedSubscription : s);
        return Promise.resolve(true);
    }

    findAllActive(): Promise<TelegramSubscription[]> {
        return Promise.resolve(this.subscriptions.filter((s) => s.active));
    }

    findByChatId(chatId: string): Promise<TelegramSubscription> {
        const subscription = this.subscriptions.find((s) => s.chatId === chatId);
        if (!subscription) {
            throw new Error(`Chat ${chatId} not found}`)
        }
        return Promise.resolve(subscription);
    }

    update(chatId: string, data: UpdateTelegramSubscriptionDTO): Promise<TelegramSubscription> {
        const subscription = this.subscriptions.find((s) => s.chatId === chatId);
        if (!subscription) {
            throw new Error(`Chat ${chatId} not found}`)
        }
        const updatedSubscription: TelegramSubscription = {
            ...subscription,
            ...data,
        };
        this.subscriptions = this.subscriptions.map((s) => updatedSubscription.id === s.id ? updatedSubscription : s);
        return Promise.resolve(updatedSubscription);
    }
}
