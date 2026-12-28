import type { NextFunction, Request, Response } from "express";
import { ZodError } from "zod";
import { logger } from "../logger/logger.js";

export class HttpError extends Error {
    constructor(
        public readonly statusCode: number,
        message: string
    ) {
        super(message);
        this.name = "HttpError";
    }
}

export function resolveStatusCode(error: unknown): number {
    if (error instanceof HttpError) {
        return error.statusCode;
    }
    if (error instanceof ZodError) {
        return 400;
    }
    if (error instanceof Error) {
        const msg = error.message.toLowerCase();
        if (
            msg.includes("nie znaleziono") ||
            msg.includes("nie istnieje") ||
            msg.includes("not found") ||
            msg.includes("does not exist")
        ) {
            return 404;
        }
        if (
            msg.includes("brak uprawnień") ||
            msg.includes("nie masz uprawnień") ||
            msg.includes("nieaktywn") ||
            msg.includes("not allowed") ||
            msg.includes("inactive") ||
            msg.includes("permission")
        ) {
            return 403;
        }
        if (
            msg.includes("już istnieje") ||
            msg.includes("już jest") ||
            msg.includes("już ma") ||
            msg.includes("już zasubskrybowan") ||
            msg.includes("already ")
        ) {
            return 409;
        }
        if (
            msg.includes("musi ") ||
            msg.includes("muszą ") ||
            msg.includes("nie może") ||
            msg.includes("nie można") ||
            msg.includes("poza realistycznym zakresem") ||
            msg.includes("nieprawidłow") ||
            msg.includes("podaj ") ||
            msg.includes("must be") ||
            msg.includes("cannot") ||
            msg.includes("out of realistic range") ||
            msg.includes("invalid") ||
            msg.includes("provide")
        ) {
            return 400;
        }
    }
    return 500;
}

export function errorHandler(err: unknown, req: Request, res: Response, _next: NextFunction): void {
    const statusCode = resolveStatusCode(err);

    logger.error(
        {
            err,
            method: req.method,
            url: req.originalUrl,
            ip: req.ip
        },
        "Unhandled request error"
    )

    if (err instanceof ZodError) {
        res.status(400).json({
            error: "Błąd walidacji",
            details: err.issues.map((issue) => ({
                path: issue.path.join("."),
                message: issue.message,
            })),
        });
        return;
    }

    if (err instanceof Error) {
        res.status(statusCode).json({
            error: err.message,
        });
        return;
    }

    res.status(500).json({
        error: "Wewnętrzny błąd serwera",
    });
}
