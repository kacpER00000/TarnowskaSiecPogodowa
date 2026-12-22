import type { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";
import { jwtConfig } from "../config/jwt.config.js";
import type { JwtPayload } from "../types/types.js";
import { authFailuresTotal } from "../metrics/index.js";

export const verifyToken = (req: Request, res: Response, next: NextFunction) => {
    const token = req.cookies.access_token;
    if (!token) {
        authFailuresTotal.inc({ reason: "missing_token" });
        return res.status(401).json({ message: "Wymagane uwierzytelnienie. Brak tokenu." });
    }
    try {
        const decoded = jwt.verify(token, jwtConfig.jwtSecret);
        if (typeof decoded === "string" || typeof decoded.userId !== "string" || typeof decoded.role !== "string") {
            authFailuresTotal.inc({ reason: "invalid_token" });
            return res.status(403).json({ message: "Nieprawidłowy lub wygasły token." });
        }
        req.accessToken = {
            userId: decoded.userId,
            role: decoded.role,
        } as JwtPayload;
        next();
    } catch (error) {
        const reason = error instanceof jwt.TokenExpiredError ? "expired_token" : "invalid_token";
        authFailuresTotal.inc({ reason });
        res.clearCookie("access_token", {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "strict",
            path: "/",
        });
        return res.status(403).json({ message: "Nieprawidłowy lub wygasły token." });
    }
};
