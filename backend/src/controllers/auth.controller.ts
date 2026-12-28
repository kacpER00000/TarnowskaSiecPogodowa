import { Router, type NextFunction, type Request, type Response } from "express";
import jwt from "jsonwebtoken";
import type { UserService } from "../services/user.service.js";
import { RegisterUserSchema, type JwtPayload } from "../types/types.js";
import { HttpError } from "./error_handler.js";
import { verifyToken } from "../middleware/auth.middleware.js";
import { jwtConfig } from "../config/jwt.config.js";
import { getIO } from "../socket.js";
import { authFailuresTotal, socketIOEventsEmittedTotal } from "../metrics/index.js";
import { logger } from "../logger/logger.js";

export class AuthController {
    public readonly router: Router;

    constructor(private readonly userService: UserService) {
        this.router = Router();
        this.initializeRoutes();
    }

    private initializeRoutes(): void {
        this.router.post("/", this.registerUser);
        this.router.post("/login", this.loginUser);
        this.router.delete("/logout", verifyToken, this.logoutUser);
    }

    public logoutUser = (_req: Request, res: Response): void => {
        const userId = _req.cookies.access_token!;
        res.clearCookie("access_token", {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "strict",
            path: "/",
        });
        const io = getIO();
        if (io) {
            io.to(`user:${userId}`).emit("logout");
            socketIOEventsEmittedTotal.inc({ event: "logout" });
            io.in(`user:${userId}`).socketsLeave(`user:${userId}`);
        }
        logger.info({ userId: _req.accessToken?.userId }, "User logged out");
        res.status(200).json({ message: "Successfully logout." });
    };

    public registerUser = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
        try {
            const parsed = RegisterUserSchema.parse({ body: req.body });
            const createdUser = await this.userService.addUser(parsed.body);
            logger.info({ userId: createdUser.userId, login: createdUser.login, role: createdUser.role }, "User registered");
            res.status(201).json(createdUser);
        } catch (error) {
            next(error);
        }
    };

    public loginUser = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
        try {
            const { login, password } = req.body as { login?: string; password?: string };
            if (!login || !password) {
                throw new HttpError(400, "Login i hasło są wymagane.");
            }
            const user = await this.userService.getUserByLoginAndPassword(login, password);
            if (!user) {
                authFailuresTotal.inc({ reason: "bad_credentials" });
                throw new HttpError(401, "Nieprawidłowy login lub hasło.");
            }

            const jwtPayload: JwtPayload = {
                userId: user.userId,
                role: user.role,
            };

            const token = jwt.sign(jwtPayload, jwtConfig.jwtSecret, { expiresIn: "1h" });

            res.cookie("access_token", token, {
                httpOnly: true,
                secure: process.env.NODE_ENV === "production",
                sameSite: "strict",
                maxAge: 60 * 60 * 1000,
                path: "/",
            });
            logger.info({ userId: user.userId, role: user.role }, "User logged in");
            res.status(200).json({ message: "Successfully login." });
        } catch (error) {
            next(error);
        }
    };
}
