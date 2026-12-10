import { Router, type NextFunction, type Request, type Response } from "express";
import type { ForecastService } from "../services/forecasts.service.js";
import { HttpError } from "./error_handler.js";

export class ForecastController {
    public readonly router: Router;

    constructor(private readonly forecastService: ForecastService) {
        this.router = Router();
        this.initializeRoutes();
    }

    private initializeRoutes(): void {
        this.router.get("/latest", this.getLatest);
        this.router.get("/range", this.getBetweenDates);
    }

    public getLatest = async (_req: Request, res: Response, next: NextFunction): Promise<void> => {
        try {
            const latest = await this.forecastService.getLatestForecast();
            if (!latest) {
                throw new HttpError(404, "Nie znaleziono prognozy pogody.");
            }
            res.status(200).json(latest);
        } catch (error) {
            next(error);
        }
    };

    public getBetweenDates = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
        try {
            const { startDate, endDate } = req.query as { startDate?: string; endDate?: string };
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

            const forecasts = await this.forecastService.getForecastsBetween(parsedStart, parsedEnd);
            res.status(200).json(forecasts);
        } catch (error) {
            next(error);
        }
    };
}
