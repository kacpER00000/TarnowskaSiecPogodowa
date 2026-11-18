import type { ITelegramRepository, SubscribeTelegramDTO, UpdateTelegramSubscriptionDTO } from "./telegram.repository.js";
import type { TelegramSubscription } from "../../models/telegram_subscriptions.model.js";

export class MockTelegramRepository implements ITelegramRepository {
    private static numOfSubscriptions = 0;

    constructor(private subscriptions: TelegramSubscription[] = []) {
    }

    create(data: SubscribeTelegramDTO): Promise<TelegramSubscription> {
        MockTelegramRepository.numOfSubscriptions++;
        const subscription: TelegramSubscription = {
            id: MockTelegramRepository.numOfSubscriptions.toString(),
            ...data,
            createdAt: new Date(),
        };
        this.subscriptions.push(subscription);
        return Promise.resolve(subscription);
    }

    delete(id: string): Promise<boolean> {
        const subscription: TelegramSubscription | undefined = this.subscriptions.find((s) => s.id === id);
        if (!subscription) {
            return Promise.resolve(false);
        }
        this.subscriptions.splice(this.subscriptions.indexOf(subscription), 1);
        return Promise.resolve(true);
    }

    findAll(): Promise<TelegramSubscription[]> {
        return Promise.resolve(this.subscriptions);
    }

    findById(id: string): Promise<TelegramSubscription | null> {
        const subscription = this.subscriptions.find((s) => s.id === id);
        if (!subscription) {
            return Promise.resolve(null);
        }
        return Promise.resolve(subscription);
    }

    findByUserId(userId: string): Promise<TelegramSubscription[]> {
        const subscriptions = this.subscriptions.filter((s) => s.userId === userId);
        return Promise.resolve(subscriptions);
    }

    findByChatId(chatId: string): Promise<TelegramSubscription | null> {
        const subscription = this.subscriptions.find((s) => s.chatId === chatId);
        if (!subscription) {
            return Promise.resolve(null);
        }
        return Promise.resolve(subscription);
    }

    update(id: string, data: UpdateTelegramSubscriptionDTO): Promise<TelegramSubscription | null> {
        const subscription = this.subscriptions.find((s) => s.id === id);
        if (!subscription) {
            return Promise.resolve(null);
        }
        const updatedSubscription: TelegramSubscription = {
            ...subscription,
            ...data,
        };
        this.subscriptions = this.subscriptions.map((s) => updatedSubscription.id === s.id ? updatedSubscription : s);
        return Promise.resolve(updatedSubscription);
    }
}
