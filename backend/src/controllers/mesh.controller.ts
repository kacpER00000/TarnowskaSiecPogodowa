import { Router, type NextFunction, type Request, type Response } from "express";
import type { MeshService } from "../services/mesh.service.js";
import { CreateMeshSchema, UpdateMeshSchema } from "../types/types.js";
import { HttpError } from "./error_handler.js";

export class MeshController {
    public readonly router: Router;

    constructor(private readonly meshService: MeshService) {
        this.router = Router();
        this.initializeRoutes();
    }

    private initializeRoutes(): void {
        this.router.get("/", this.getAll);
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

    public getAll = async (_req: Request, res: Response, next: NextFunction): Promise<void> => {
        try {
            const meshes = await this.meshService.getAll();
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
            const ownerId = this.extractOwnerId(req);
            const parsed = CreateMeshSchema.parse({ body: req.body });
            const created = await this.meshService.create(ownerId, parsed.body);
            res.status(201).json(created);
        } catch (error) {
            next(error);
        }
    };

    public update = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
        try {
            const id = req.params.id as string;
            const ownerId = this.extractOwnerId(req);
            const parsed = UpdateMeshSchema.parse({ body: req.body });
            const updated = await this.meshService.update(ownerId, id, parsed.body);
            res.status(200).json(updated);
        } catch (error) {
            next(error);
        }
    };

    public delete = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
        try {
            const id = req.params.id as string;
            const ownerId = this.extractOwnerId(req);
            await this.meshService.delete(ownerId, id);
            res.status(204).send();
        } catch (error) {
            next(error);
        }
    };
}
