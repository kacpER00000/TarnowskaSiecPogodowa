import { Router, type NextFunction, type Request, type Response } from "express";
import type { TelegramService } from "../services/telegram.service.js";
import { SubscribeTelegramSchema, UpdateTelegramSubscriptionSchema } from "../types/types.js";

export class TelegramController {
    public readonly router: Router;

    constructor(private readonly telegramService: TelegramService) {
        this.router = Router();
        this.initializeRoutes();
    }

    private initializeRoutes(): void {
        this.router.get("/", this.getAllActive);
        this.router.get("/:chatId", this.getByChatId);
        this.router.post("/", this.subscribe);
        this.router.put("/:chatId", this.update);
        this.router.delete("/:chatId", this.unsubscribe);
    }

    public getAllActive = async (_req: Request, res: Response, next: NextFunction): Promise<void> => {
        try {
            const subscriptions = await this.telegramService.getAllActive();
            res.status(200).json(subscriptions);
        } catch (error) {
            next(error);
        }
    };

    public getByChatId = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
        try {
            const chatId = req.params.chatId as string;
            const subscription = await this.telegramService.getByChatId(chatId);
            res.status(200).json(subscription);
        } catch (error) {
            next(error);
        }
    };

    public subscribe = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
        try {
            const parsed = SubscribeTelegramSchema.parse({ body: req.body });
            const created = await this.telegramService.subscribe(parsed.body);
            res.status(201).json(created);
        } catch (error) {
            next(error);
        }
    };

    public update = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
        try {
            const chatId = req.params.chatId as string;
            const parsed = UpdateTelegramSubscriptionSchema.parse({ body: req.body });
            const updated = await this.telegramService.update(chatId, parsed.body);
            res.status(200).json(updated);
        } catch (error) {
            next(error);
        }
    };

    public unsubscribe = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
        try {
            const chatId = req.params.chatId as string;
            await this.telegramService.unsubscribe(chatId);
            res.status(204).send();
        } catch (error) {
            next(error);
        }
    };
}
