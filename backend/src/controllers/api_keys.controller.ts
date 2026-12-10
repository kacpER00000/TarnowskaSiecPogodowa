import { Router, type NextFunction, type Request, type Response } from "express";
import type { ApiKeyService } from "../services/api_keys.service.js";
import { HttpError } from "./error_handler.js";
import { verifyToken } from "../middleware/auth.middleware.js";

export class ApiKeyController {
    public readonly router: Router;

    constructor(private readonly apiKeyService: ApiKeyService) {
        this.router = Router();
        this.initializeRoutes();
    }

    private initializeRoutes(): void {
        this.router.get("/", verifyToken, this.getApiKeys);
        this.router.get("/my", verifyToken, this.getUserApiKeys);
        this.router.get("/:id", verifyToken, this.getById);
        this.router.post("/", verifyToken, this.create);
        this.router.put("/:id/assign", verifyToken, this.assign);
        this.router.put("/:id", verifyToken, this.assign);
        this.router.delete("/:id", verifyToken, this.revoke);
    }

    public getApiKeys = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
        try {
            const accessToken = req.access_token!;
            if (accessToken.role !== "admin") {
                throw new HttpError(403, "Brak uprawnień do wyświetlenia tego zasobu.");
            }

            const { userId, stationId } = req.query as { userId?: string; stationId?: string };
            if (userId) {
                const keys = await this.apiKeyService.getByUserId(userId, accessToken);
                res.status(200).json(keys);
                return;
            }
            if (stationId) {
                const keys = await this.apiKeyService.getByStationId(stationId, accessToken);
                res.status(200).json(keys);
                return;
            }
            const keys = await this.apiKeyService.getAll(accessToken);
            res.status(200).json(keys);
        } catch (error) {
            next(error);
        }
    };

    public getUserApiKeys = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
        try{
            const accessToken = req.access_token!;
            const keys = await this.apiKeyService.getByUserId(accessToken.userId, accessToken);
            res.status(200).json(keys);
            return;
        } catch (error){
            next(error);
        }
    }

    public getById = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
        try {
            const id = req.params.id as string;
            const key = await this.apiKeyService.getById(id, req.access_token!);
            res.status(200).json(key);
        } catch (error) {
            next(error);
        }
    };

    public create = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
        try {
            const ownerId = req.access_token!.userId;
            const created = await this.apiKeyService.create(ownerId);
            res.status(201).json(created);
        } catch (error) {
            next(error);
        }
    };

    public assign = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
        try {
            const id = req.params.id as string;
            const ownerId = req.access_token!.userId;
            const { stationId } = req.body as { stationId?: string };
            if (!stationId) {
                throw new HttpError(400, "Pole 'stationId' jest wymagane w treści żądania.");
            }
            const updated = await this.apiKeyService.assign(ownerId, id, stationId);
            res.status(200).json(updated);
        } catch (error) {
            next(error);
        }
    };

    public revoke = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
        try {
            const id = req.params.id as string;
            await this.apiKeyService.revoke(id, req.access_token!);
            res.status(204).send();
        } catch (error) {
            next(error);
        }
    };
}
