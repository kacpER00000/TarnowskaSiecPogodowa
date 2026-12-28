import { Router, type NextFunction, type Request, type Response } from "express";
import type { StationService } from "../services/stations.service.js";
import type { UpdateStationDTO } from "../repositories/station/stations.repository.js";
import { AddStationSchema, UpdateStationSchema } from "../types/types.js";
import { HttpError } from "./error_handler.js";
import { verifyToken } from "../middleware/auth.middleware.js";
import { logger } from "../logger/logger.js";

export class StationController {
    public readonly router: Router;

    constructor(private readonly stationService: StationService) {
        this.router = Router();
        this.initializeRoutes();
    }

    private initializeRoutes(): void {
        this.router.get("/", verifyToken, this.getStations);
        this.router.get("/:id", verifyToken, this.getById);
        this.router.post("/", verifyToken, this.create);
        this.router.put("/:id", verifyToken, this.update);
        this.router.delete("/:id", verifyToken, this.delete);
    }

    public getStations = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
        try {
            const { ownerId, meshId, search } = req.query as {
                ownerId?: string;
                meshId?: string;
                search?: string;
            };
            const trimmedSearch = typeof search === "string" ? search.trim() : undefined;
            const hasPage = req.query.page !== undefined;
            const page = hasPage ? parseInt(req.query.page as string, 10) : undefined;
            if (hasPage && (page === undefined || isNaN(page) || page <= 0)) {
                throw new HttpError(400, "Numer strony musi być dodatnią liczbą całkowitą.");
            }
            if (ownerId) {
                const stations = hasPage
                    ? await this.stationService.getByOwnerIdPaginated(ownerId, page!, trimmedSearch)
                    : await this.stationService.getByOwnerId(ownerId, trimmedSearch);
                res.status(200).json(stations);
                return;
            }
            if (meshId) {
                const stations = hasPage
                    ? await this.stationService.getByMeshIdPaginated(meshId, page!, trimmedSearch)
                    : await this.stationService.getByMeshId(meshId, trimmedSearch);
                res.status(200).json(stations);
                return;
            }
            const stations = hasPage
                ? await this.stationService.getAllPaginated(page!, trimmedSearch)
                : await this.stationService.getAll(trimmedSearch);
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
            const ownerId = req.accessToken!.userId;
            const parsed = AddStationSchema.parse({ body: req.body });
            const created = await this.stationService.create(ownerId, parsed.body);
            logger.info({ stationId: created.id, ownerId, name: created.name }, "Station created");
            res.status(201).json(created);
        } catch (error) {
            next(error);
        }
    };

    public update = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
        try {
            const id = req.params.id as string;
            const parsed = UpdateStationSchema.parse({ body: req.body });
            const updateData: UpdateStationDTO = {
                ...(parsed.body.name !== undefined && { name: parsed.body.name }),
                ...(parsed.body.lat !== undefined && { lat: parsed.body.lat }),
                ...(parsed.body.lng !== undefined && { lng: parsed.body.lng }),
                ...(parsed.body.elevation !== undefined && { elevation: parsed.body.elevation }),
                ...(parsed.body.meshId !== undefined && { meshId: parsed.body.meshId }),
            };
            const updated = await this.stationService.update(id, req.accessToken!, updateData);
            logger.info({ stationId: id, actorId: req.accessToken!.userId }, "Station updated");
            res.status(200).json(updated);
        } catch (error) {
            next(error);
        }
    };

    public delete = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
        try {
            const id = req.params.id as string;
            await this.stationService.delete(id, req.accessToken!);
            logger.info({ stationId: id, actorId: req.accessToken!.userId }, "Station deleted");
            res.status(204).send();
        } catch (error) {
            next(error);
        }
    };
}
