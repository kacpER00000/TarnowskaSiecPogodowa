import { Router, type NextFunction, type Request, type Response } from "express";
import type { ApiKeyService } from "../services/api_keys.service.js";
import { HttpError } from "./error_handler.js";

export class ApiKeyController {
    public readonly router: Router;

    constructor(private readonly apiKeyService: ApiKeyService) {
        this.router = Router();
        this.initializeRoutes();
    }

    private initializeRoutes(): void {
        this.router.get("/", this.getApiKeys);
        this.router.get("/:id", this.getById);
        this.router.post("/", this.create);
        this.router.put("/:id/assign", this.assign);
        this.router.put("/:id", this.assign);
        this.router.delete("/:id", this.revoke);
    }

    private extractOwnerId(req: Request): string {
        const ownerId =
            (req.headers["x-user-id"] as string | undefined) ??
            (req.body?.ownerId as string | undefined) ??
            (req.query.ownerId as string | undefined);

        if (!ownerId) {
            throw new HttpError(400, "ownerId is required (in body, query, or x-user-id header).");
        }
        return ownerId;
    }

    public getApiKeys = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
        try {
            const { userId, stationId } = req.query as { userId?: string; stationId?: string };
            if (userId) {
                const keys = await this.apiKeyService.getByUserId(userId);
                res.status(200).json(keys);
                return;
            }
            if (stationId) {
                const keys = await this.apiKeyService.getByStationId(stationId);
                res.status(200).json(keys);
                return;
            }
            const keys = await this.apiKeyService.getAll();
            res.status(200).json(keys);
        } catch (error) {
            next(error);
        }
    };

    public getById = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
        try {
            const id = req.params.id as string;
            const key = await this.apiKeyService.getById(id);
            res.status(200).json(key);
        } catch (error) {
            next(error);
        }
    };

    public create = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
        try {
            const ownerId = this.extractOwnerId(req);
            const created = await this.apiKeyService.create(ownerId);
            res.status(201).json(created);
        } catch (error) {
            next(error);
        }
    };

    public assign = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
        try {
            const id = req.params.id as string;
            const ownerId = this.extractOwnerId(req);
            const { stationId } = req.body as { stationId?: string };
            if (!stationId) {
                throw new HttpError(400, "stationId is required in request body.");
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
            const ownerId = this.extractOwnerId(req);
            await this.apiKeyService.revoke(ownerId, id);
            res.status(204).send();
        } catch (error) {
            next(error);
        }
    };
}
