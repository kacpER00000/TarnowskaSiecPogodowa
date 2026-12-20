import type { ITelegramRepository, UpdateTelegramSubscriptionDTO } from "./telegram.repository.js";
import type { TelegramSubscription } from "../../models/telegram_subscriptions.model.js";
import type { SubscribeTelegramRequest } from "../../types/types.js";

export class MockTelegramRepository implements ITelegramRepository {
    private static lastId = 0;

    constructor(private subscriptions: TelegramSubscription[] = []) {
        MockTelegramRepository.lastId = Math.max(MockTelegramRepository.lastId, subscriptions.length);
    }

    public create(data: SubscribeTelegramRequest): Promise<TelegramSubscription> {
        const foundSubscription = this.subscriptions.find((subscription) => subscription.chatId === data.chatId);
        if (foundSubscription) {
            if (foundSubscription.active) {
                throw new Error("Ten czat jest już zasubskrybowany.");
            }
            const reactivated: TelegramSubscription = {
                ...foundSubscription,
                intervalMinutes: data.intervalMinutes,
                active: true,
            };
            this.subscriptions = this.subscriptions.map((subscription) =>
                subscription.id === reactivated.id ? reactivated : subscription
            );
            return Promise.resolve(reactivated);
        }
        MockTelegramRepository.lastId++;
        const subscription: TelegramSubscription = {
            id: MockTelegramRepository.lastId.toString(),
            ...data,
            active: true,
            createdAt: new Date(),
        };
        this.subscriptions.push(subscription);
        return Promise.resolve(subscription);
    }

    public delete(chatId: string): Promise<boolean> {
        const subscription = this.subscriptions.find((item) => item.chatId === chatId);
        if (!subscription || !subscription.active) {
            throw new Error("Nie znaleziono aktywnej subskrypcji dla tego czatu.");
        }
        const updatedSubscription = { ...subscription, active: false };
        this.subscriptions = this.subscriptions.map((item) =>
            item.id === updatedSubscription.id ? updatedSubscription : item
        );
        return Promise.resolve(true);
    }

    public findAllActive(): Promise<TelegramSubscription[]> {
        return Promise.resolve(this.subscriptions.filter((subscription) => subscription.active));
    }

    public findByChatId(chatId: string): Promise<TelegramSubscription> {
        const subscription = this.subscriptions.find((item) => item.chatId === chatId);
        if (!subscription) {
            throw new Error(`Nie znaleziono czatu ${chatId}.`);
        }
        return Promise.resolve(subscription);
    }

    public update(chatId: string, data: UpdateTelegramSubscriptionDTO): Promise<TelegramSubscription> {
        const subscription = this.subscriptions.find((item) => item.chatId === chatId);
        if (!subscription) {
            throw new Error(`Nie znaleziono czatu ${chatId}.`);
        }
        const updatedSubscription: TelegramSubscription = {
            ...subscription,
            ...data,
        };
        this.subscriptions = this.subscriptions.map((item) =>
            updatedSubscription.id === item.id ? updatedSubscription : item
        );
        return Promise.resolve(updatedSubscription);
    }
}
