import { Router, type NextFunction, type Request, type Response } from "express";
import type { ReadingService } from "../services/readings.service.js";
import { AddReadingSchema } from "../types/types.js";
import { HttpError } from "./error_handler.js";
import type { ApiKeyService } from "../services/api_keys.service.js";

export class ReadingController {
    public readonly router: Router;

    constructor(private readonly readingService: ReadingService, private readonly apiKeyService: ApiKeyService) {
        this.router = Router();
        this.initializeRoutes();
    }

    private initializeRoutes(): void {
        this.router.get("/station/:stationId", this.getByStationId);
        this.router.get("/station/:stationId/latest", this.getLatestByStationId);
        this.router.get("/station/:stationId/range", this.getByDatesBetween);
        this.router.post("/", this.create);
    }

    private extractApiKey(req: Request): string {
        const apiKey = req.headers["x-api-key"] as string | undefined;
        if (!apiKey) {
            throw new HttpError(401, "API key is required to send a reading.");
        }
        return apiKey;
    }

    public getByStationId = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
        try {
            const stationId = req.params.stationId as string;
            const readings = await this.readingService.getByStationId(stationId);
            res.status(200).json(readings);
        } catch (error) {
            next(error);
        }
    };

    public getLatestByStationId = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
        try {
            const stationId = req.params.stationId as string;
            const hours = req.query.hours ? parseInt(req.query.hours as string, 10) : 1;
            if (isNaN(hours) || hours <= 0) {
                throw new HttpError(400, "Query parameter 'hours' must be a positive number.");
            }
            const readings = await this.readingService.getLatestByStationId(stationId, hours);
            res.status(200).json(readings);
        } catch (error) {
            next(error);
        }
    };

    public getByDatesBetween = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
        try {
            const stationId = req.params.stationId as string;
            const { startDate, endDate } = req.query as { startDate?: string; endDate?: string };
            if (!startDate) {
                throw new HttpError(400, "Query parameter 'startDate' is required.");
            }
            const parsedStart = new Date(startDate);
            if (isNaN(parsedStart.getTime())) {
                throw new HttpError(400, "Invalid 'startDate' format.");
            }
            const parsedEnd = endDate ? new Date(endDate) : undefined;
            if (parsedEnd && isNaN(parsedEnd.getTime())) {
                throw new HttpError(400, "Invalid 'endDate' format.");
            }

            const readings = await this.readingService.getByStationIdAndDatesBetween(
                stationId,
                parsedStart,
                parsedEnd
            );
            res.status(200).json(readings);
        } catch (error) {
            next(error);
        }
    };

    public create = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
        try {
            const apiKey = this.extractApiKey(req);
            const apiKeyEntry = await this.apiKeyService.getByApiKey(apiKey);
            if (
                apiKeyEntry.revokedAt ||
                !apiKeyEntry.stationId ||
                new Date(apiKeyEntry.expiresAt).getTime() <= Date.now()
            ) {
                throw new HttpError(403, "Provided API key is invalid, expired, or revoked.");
            }
            const parsed = AddReadingSchema.parse({ body: req.body });
            const created = await this.readingService.create(apiKeyEntry.stationId, parsed.body);
            await this.apiKeyService.markAsUsed(apiKeyEntry.userId, apiKeyEntry.id);
            res.status(201).json(created);
        } catch (error) {
            next(error);
        }
    };
}
