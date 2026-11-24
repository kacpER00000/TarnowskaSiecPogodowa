import { Router, type NextFunction, type Request, type Response } from "express";
import type { UserService } from "../services/user.service.js";
import { RegisterUserSchema, UpdateUserSchema } from "../types/types.js";
import { HttpError } from "./error_handler.js";

export class UserController {
    public readonly router: Router;

    constructor(private readonly userService: UserService) {
        this.router = Router();
        this.initializeRoutes();
    }

    private initializeRoutes(): void {
        this.router.get("/", this.getUsers);
        this.router.get("/:id", this.getUserById);
        this.router.post("/", this.registerUser);
        this.router.post("/login", this.loginUser);
        this.router.put("/:id", this.updateUser);
        this.router.put("/:id/status", this.changeActiveStatus);
        this.router.delete("/:id", this.deleteUser);
    }

    public getUsers = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
        try {
            const loggedUserId = (req.query.loggedUserId as string) ?? "";
            const page = req.query.page ? parseInt(req.query.page as string, 10) : 1;
            if (isNaN(page) || page <= 0) {
                throw new HttpError(400, "Page must be a positive integer.");
            }
            const result = await this.userService.getUsers(loggedUserId, page);
            res.status(200).json(result);
        } catch (error) {
            next(error);
        }
    };

    public getUserById = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
        try {
            const id = req.params.id as string;
            const user = await this.userService.getUserInfo(id);
            res.status(200).json(user);
        } catch (error) {
            next(error);
        }
    };

    public registerUser = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
        try {
            const parsed = RegisterUserSchema.parse({ body: req.body });
            const createdUser = await this.userService.addUser(parsed.body);
            res.status(201).json(createdUser);
        } catch (error) {
            next(error);
        }
    };

    public loginUser = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
        try {
            const { login, password } = req.body as { login?: string; password?: string };
            if (!login || !password) {
                throw new HttpError(400, "Login and password are required.");
            }
            const user = await this.userService.getUserByLoginAndPassword(login, password);
            if (!user) {
                throw new HttpError(401, "Invalid login or password.");
            }
            res.status(200).json(user);
        } catch (error) {
            next(error);
        }
    };

    public updateUser = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
        try {
            const id = req.params.id as string;
            const parsed = UpdateUserSchema.parse({ body: req.body });
            await this.userService.updateUserPassword(id, parsed.body);
            const updatedUser = await this.userService.getUserInfo(id);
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
                throw new HttpError(400, "Field 'active' (boolean) is required.");
            }
            await this.userService.changeUserActiveStatus(id, active);
            res.status(200).json({ message: "User active status updated.", active });
        } catch (error) {
            next(error);
        }
    };

    public deleteUser = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
        try {
            const id = req.params.id as string;
            await this.userService.deleteUser(id);
            res.status(204).send();
        } catch (error) {
            next(error);
        }
    };
}
