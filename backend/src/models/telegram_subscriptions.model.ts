export interface TelegramSubscription {
  id: string;
  userId: string;
  chatId: string;
  intervalMinutes: number;
  active: boolean;
  lastSentAt?: Date;
  createdAt: Date;
}
