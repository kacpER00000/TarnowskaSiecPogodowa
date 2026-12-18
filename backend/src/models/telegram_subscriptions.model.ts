export interface TelegramSubscription {
    id: string;
    chatId: string;
    intervalMinutes: number;
    active: boolean;
    lastSentAt?: Date;
    createdAt: Date;
}
