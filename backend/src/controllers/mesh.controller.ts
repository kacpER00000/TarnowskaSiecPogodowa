import { Router, type NextFunction, type Request, type Response } from "express";
import type { MeshService } from "../services/mesh.service.js";
import { CreateMeshSchema, UpdateMeshSchema } from "../types/types.js";
import { verifyToken } from "../middleware/auth.middleware.js";
import { HttpError } from "./error_handler.js";
import { logger } from "../logger/logger.js";

export class MeshController {
    public readonly router: Router;

    constructor(private readonly meshService: MeshService) {
        this.router = Router();
        this.initializeRoutes();
    }

    private initializeRoutes(): void {
        this.router.get("/", verifyToken, this.getAll);
        this.router.get("/:id", verifyToken, this.getById);
        this.router.post("/", verifyToken, this.create);
        this.router.put("/:id", verifyToken, this.update);
        this.router.delete("/:id/stations", verifyToken, this.deleteStations);
        this.router.delete("/:id", verifyToken, this.delete);
    }

    public getAll = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
        try {
            const search = typeof req.query.search === "string" ? req.query.search.trim() : undefined;
            const ownerId = typeof req.query.ownerId === "string" ? req.query.ownerId : undefined;
            const hasPage = req.query.page !== undefined;
            const page = hasPage ? parseInt(req.query.page as string, 10) : undefined;
            if (hasPage && (page === undefined || isNaN(page) || page <= 0)) {
                throw new HttpError(400, "Numer strony musi być dodatnią liczbą całkowitą.");
            }
            const meshes = hasPage
                ? await this.meshService.getAllPaginated(page!, search, ownerId)
                : await this.meshService.getAll(search, ownerId);
            res.status(200).json(meshes);
        } catch (error) {
            next(error);
        }
    };

    public getById = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
        try {
            const id = req.params.id as string;
            const mesh = await this.meshService.getById(id);
            res.status(200).json(mesh);
        } catch (error) {
            next(error);
        }
    };

    public create = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
        try {
            const ownerId = req.accessToken!.userId;
            const parsed = CreateMeshSchema.parse({ body: req.body });
            const created = await this.meshService.create(ownerId, parsed.body);
            logger.info({ meshId: created.id, ownerId, name: created.name }, "Mesh created");
            res.status(201).json(created);
        } catch (error) {
            next(error);
        }
    };

    public update = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
        try {
            const id = req.params.id as string;
            const parsed = UpdateMeshSchema.parse({ body: req.body });
            const updated = await this.meshService.update(id, req.accessToken!, parsed.body);
            logger.info({ meshId: id, actorId: req.accessToken!.userId }, "Mesh updated");
            res.status(200).json(updated);
        } catch (error) {
            next(error);
        }
    };

    public delete = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
        try {
            const id = req.params.id as string;
            await this.meshService.delete(id, req.accessToken!);
            logger.info({ meshId: id, actorId: req.accessToken!.userId }, "Mesh deleted");
            res.status(204).send();
        } catch (error) {
            next(error);
        }
    };

    public deleteStations = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
        try {
            const rawStationIds = req.query.stationIds;
            const stationIds = Array.isArray(rawStationIds)
                ? rawStationIds.map(String).filter(Boolean)
                : typeof rawStationIds === "string"
                  ? rawStationIds
                        .split(",")
                        .map((stationId) => stationId.trim())
                        .filter(Boolean)
                  : [];

            if (stationIds.length === 0) {
                throw new HttpError(400, "Parametr zapytania 'stationIds' jest wymagany.");
            }

            const id = req.params.id as string;
            await this.meshService.deleteStationsFromMesh(id, req.accessToken!, stationIds);
            logger.info({ meshId: id, actorId: req.accessToken!.userId, stationIds }, "Stations removed from mesh");
            res.status(204).send();
        } catch (error) {
            next(error);
        }
    };
}
