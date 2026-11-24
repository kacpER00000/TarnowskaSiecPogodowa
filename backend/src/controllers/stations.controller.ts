import { Router, type NextFunction, type Request, type Response } from "express";
import type { StationService } from "../services/stations.service.js";
import type { UpdateStationRequest } from "../repositories/station/stations.repository.js";
import { AddStationSchema, UpdateStationSchema } from "../types/types.js";
import { HttpError } from "./error_handler.js";

export class StationController {
    public readonly router: Router;

    constructor(private readonly stationService: StationService) {
        this.router = Router();
        this.initializeRoutes();
    }

    private initializeRoutes(): void {
        this.router.get("/", this.getStations);
        this.router.get("/:id", this.getById);
        this.router.post("/", this.create);
        this.router.put("/:id", this.update);
        this.router.delete("/:id", this.delete);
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

    public getStations = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
        try {
            const { ownerId, meshId } = req.query as { ownerId?: string; meshId?: string };
            if (ownerId) {
                const stations = await this.stationService.getByOwnerId(ownerId);
                res.status(200).json(stations);
                return;
            }
            if (meshId) {
                const stations = await this.stationService.getByMeshId(meshId);
                res.status(200).json(stations);
                return;
            }
            const stations = await this.stationService.getAll();
            res.status(200).json(stations);
        } catch (error) {
            next(error);
        }
    };

    public getById = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
        try {
            const id = req.params.id as string;
            const station = await this.stationService.getById(id);
            res.status(200).json(station);
        } catch (error) {
            next(error);
        }
    };

    public create = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
        try {
            const ownerId = this.extractOwnerId(req);
            const parsed = AddStationSchema.parse({ body: req.body });
            const created = await this.stationService.create(ownerId, parsed.body);
            res.status(201).json(created);
        } catch (error) {
            next(error);
        }
    };

    public update = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
        try {
            const id = req.params.id as string;
            const ownerId = this.extractOwnerId(req);
            const parsed = UpdateStationSchema.parse({ body: req.body });
            const updateData: UpdateStationRequest = {
                ...(parsed.body.name !== undefined && { name: parsed.body.name }),
                ...(parsed.body.lat !== undefined && { lat: parsed.body.lat }),
                ...(parsed.body.lng !== undefined && { lng: parsed.body.lng }),
                ...(parsed.body.elevation !== undefined && { elevation: parsed.body.elevation }),
                ...(parsed.body.meshId !== undefined && { meshId: parsed.body.meshId }),
            };
            const updated = await this.stationService.update(ownerId, id, updateData);
            res.status(200).json(updated);
        } catch (error) {
            next(error);
        }
    };

    public delete = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
        try {
            const id = req.params.id as string;
            const ownerId = this.extractOwnerId(req);
            await this.stationService.delete(ownerId, id);
            res.status(204).send();
        } catch (error) {
            next(error);
        }
    };
}
