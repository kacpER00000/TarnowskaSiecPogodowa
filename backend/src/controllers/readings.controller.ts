import { Router, type NextFunction, type Request, type Response } from "express";
import type { ReadingService } from "../services/readings.service.js";
import { AddReadingSchema, MetricTypeSchema } from "../types/types.js";
import { HttpError } from "./error_handler.js";
import type { ApiKeyService } from "../services/api_keys.service.js";
import { authFailuresTotal, weatherReadingsTotal } from "../metrics/index.js";
import { logger } from "../logger/logger.js";

export class ReadingController {
    public readonly router: Router;

    constructor(
        private readonly readingService: ReadingService,
        private readonly apiKeyService: ApiKeyService
    ) {
        this.router = Router();
        this.initializeRoutes();
    }

    private initializeRoutes(): void {
        this.router.get("/station/:stationId", this.getByStationId);
        this.router.get("/station/:stationId/latest", this.getLatestByStationId);
        this.router.get("/station/:stationId/latest-reading", this.getLatestReadingByStationId);
        this.router.get("/station/:stationId/range", this.getMetricByDatesBetween);
        this.router.post("/", this.create);
    }

    private extractApiKey(req: Request): string {
        const apiKey = req.headers["x-api-key"] as string | undefined;
        if (!apiKey) {
            authFailuresTotal.inc({ reason: "missing_api_key" });
            throw new HttpError(401, "Klucz API jest wymagany do wysłania odczytu.");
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
                throw new HttpError(400, "Parametr zapytania 'hours' musi być liczbą dodatnią.");
            }
            const readings = await this.readingService.getLatestByStationId(stationId, hours);
            res.status(200).json(readings);
        } catch (error) {
            next(error);
        }
    };

    public getLatestReadingByStationId = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
        try {
            const stationId = req.params.stationId as string;
            const reading = await this.readingService.getLatestReadingByStationId(stationId);
            if (!reading) {
                throw new HttpError(404, "Nie znaleziono odczytów dla tej stacji.");
            }
            res.status(200).json(reading);
        } catch (error) {
            next(error);
        }
    };

    public getMetricByDatesBetween = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
        try {
            const stationId = req.params.stationId as string;
            const { startDate, endDate, metricType } = req.query as {
                startDate?: string;
                endDate?: string;
                metricType?: string;
            };
            if (!startDate) {
                throw new HttpError(400, "Parametr zapytania 'startDate' jest wymagany.");
            }
            const parsedStart = new Date(startDate);
            if (isNaN(parsedStart.getTime())) {
                throw new HttpError(400, "Nieprawidłowy format daty 'startDate'.");
            }
            const parsedEnd = endDate ? new Date(endDate) : undefined;
            if (parsedEnd && isNaN(parsedEnd.getTime())) {
                throw new HttpError(400, "Nieprawidłowy format daty 'endDate'.");
            }

            const metricParsed = MetricTypeSchema.safeParse({ metric: metricType });
            if (!metricParsed.success) {
                throw new HttpError(400, "Nieprawidłowy typ metryki.");
            }
            const { metric } = metricParsed.data;

            const readings = await this.readingService.getMetricByStationIdAndDatesBetween(
                stationId,
                metric,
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
            let apiKeyEntry;
            try {
                apiKeyEntry = await this.apiKeyService.getByApiKey(apiKey);
            } catch (error) {
                authFailuresTotal.inc({ reason: "invalid_api_key" });
                throw error;
            }
            if (
                apiKeyEntry.revokedAt ||
                !apiKeyEntry.stationId ||
                new Date(apiKeyEntry.expiresAt).getTime() <= Date.now()
            ) {
                if (apiKeyEntry.revokedAt) {
                    authFailuresTotal.inc({ reason: "revoked_api_key" });
                } else if (new Date(apiKeyEntry.expiresAt).getTime() <= Date.now()) {
                    authFailuresTotal.inc({ reason: "expired_api_key" });
                } else {
                    authFailuresTotal.inc({ reason: "unassigned_api_key" });
                }
                throw new HttpError(403, "Podany klucz API jest nieprawidłowy, wygasł lub został unieważniony.");
            }
            const parsed = AddReadingSchema.parse({ body: req.body });
            const created = await this.readingService.create(apiKeyEntry.stationId, parsed.body);
            await this.apiKeyService.markAsUsed(apiKeyEntry.userId, apiKeyEntry.id);
            weatherReadingsTotal.inc({status: 'accepted'});
            logger.info(
                { readingId: created.id, stationId: apiKeyEntry.stationId, apiKeyId: apiKeyEntry.id },
                "Weather reading created"
            );
            res.status(201).json(created);
        } catch (error) {
            weatherReadingsTotal.inc({status: 'rejected'});
            next(error);
        }
    };
}
