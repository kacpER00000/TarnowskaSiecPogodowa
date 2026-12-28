import { Router, type NextFunction, type Request, type Response } from "express";
import type { UserService } from "../services/user.service.js";
import { UpdateUserSchema } from "../types/types.js";
import { HttpError } from "./error_handler.js";
import { verifyToken } from "../middleware/auth.middleware.js";
import { getIO } from "../socket.js";
import { socketIOEventsEmittedTotal } from "../metrics/index.js";
import { logger } from "../logger/logger.js";

export class UserController {
    public readonly router: Router;

    constructor(private readonly userService: UserService) {
        this.router = Router();
        this.initializeRoutes();
    }

    private initializeRoutes(): void {
        this.router.get("/", verifyToken, this.getUsers);
        this.router.get("/me", verifyToken, this.getLoggedUserInfo);
        this.router.get("/:id", verifyToken, this.getUserById);
        this.router.put("/:id", verifyToken, this.updateUser);
        this.router.put("/:id/status", verifyToken, this.changeActiveStatus);
        this.router.delete("/:id", verifyToken, this.deleteUser);
    }

    public getUsers = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
        try {
            const accessToken = req.accessToken!;
            if (accessToken.role !== "admin") {
                throw new HttpError(403, "Brak uprawnień do wyświetlenia tego zasobu.");
            }
            const loggedUserId = accessToken.userId;
            const page = req.query.page ? parseInt(req.query.page as string, 10) : 1;
            const search = typeof req.query.search === "string" ? req.query.search.trim() : undefined;
            if (isNaN(page) || page <= 0) {
                throw new HttpError(400, "Numer strony musi być dodatnią liczbą całkowitą.");
            }
            const result = await this.userService.getUsers(loggedUserId, page, search);
            res.status(200).json(result);
        } catch (error) {
            next(error);
        }
    };

    public getUserById = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
        try {
            const id = req.params.id as string;
            const user = await this.userService.getUserInfo(id, req.accessToken!);
            res.status(200).json(user);
        } catch (error) {
            next(error);
        }
    };

    public getLoggedUserInfo = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
        try {
            const loggedUserId = req.accessToken!.userId;
            const user = await this.userService.getUserInfo(loggedUserId, req.accessToken!);
            res.status(200).json(user);
        } catch (error) {
            next(error);
        }
    };

    public updateUser = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
        try {
            const id = req.params.id as string;
            const parsed = UpdateUserSchema.parse({ body: req.body });
            await this.userService.updateUser(id, req.accessToken!, parsed.body);
            const updatedUser = await this.userService.getUserInfo(id, req.accessToken!);
            logger.info({ targetUserId: id, actorId: req.accessToken!.userId }, "User updated");
            res.status(200).json(updatedUser);
        } catch (error) {
            next(error);
        }
    };

    public changeActiveStatus = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
        try {
            const id = req.params.id as string;
            const { active } = req.body as { active?: boolean };
            if (typeof active !== "boolean") {
                throw new HttpError(400, "Pole 'active' (boolean) jest wymagane.");
            }
            await this.userService.changeUserActiveStatus(id, req.accessToken!, active);
            if(active === false){
                const io = getIO();
                if (io) {
                    io.to(`user:${id}`).emit('deactivation');
                    socketIOEventsEmittedTotal.inc({ event: 'deactivation' });
                    io.in(`user:${id}`).socketsLeave(`user:${id}`);
                }
            }
            logger.info({ targetUserId: id, actorId: req.accessToken!.userId, active }, "User active status changed");
            res.status(200).json({ message: "User active status updated.", active });
        } catch (error) {
            next(error);
        }
    };

    public deleteUser = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
        try {
            const id = req.params.id as string;
            await this.userService.deleteUser(id, req.accessToken!);
            logger.info({ targetUserId: id, actorId: req.accessToken!.userId }, "User deleted");
            res.status(204).send();
        } catch (error) {
            next(error);
        }
    };
}
