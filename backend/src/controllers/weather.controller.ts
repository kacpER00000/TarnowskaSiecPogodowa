import { Router, type NextFunction, type Request, type Response } from "express";
import type { WeatherService } from "../services/weather.service.js";
import { HttpError } from "./error_handler.js";
import { verifyToken } from "../middleware/auth.middleware.js";
import { logger } from "../logger/logger.js";

export class WeatherController {
    public readonly router: Router;

    constructor(private readonly weatherService: WeatherService) {
        this.router = Router();
        this.initializeRoutes();
    }

    private initializeRoutes(): void {
        this.router.get("/latest", this.getLatest);
        this.router.post("/", verifyToken, this.addCurrentWeather);
    }

    public getLatest = async (_req: Request, res: Response, next: NextFunction): Promise<void> => {
        try {
            const latest = await this.weatherService.getLatestWeather();
            if (!latest) {
                throw new HttpError(404, "Nie znaleziono danych pogodowych.");
            }
            res.status(200).json(latest);
        } catch (error) {
            next(error);
        }
    };

    public addCurrentWeather = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
        try {
            if (req.accessToken!.role !== "admin") {
                throw new HttpError(403, "Brak uprawnień do wykonania tej operacji.");
            }
            const created = await this.weatherService.addCurrentWeather();
            if (!created) {
                throw new HttpError(404, "Brak odczytów z aktywnych stacji do wyliczenia pogody.");
            }
            logger.info({ weatherId: created.id, actorId: req.accessToken!.userId }, "Current weather added");
            res.status(201).json(created);
        } catch (error) {
            next(error);
        }
    };
}
