import type { NextFunction, Request, Response } from "express";
import { ZodError } from "zod";

export class HttpError extends Error {
    constructor(public readonly statusCode: number, message: string) {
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
        if (msg.includes("not found") || msg.includes("does not exist")) {
            return 404;
        }
        if (msg.includes("not allowed") || msg.includes("inactive") || msg.includes("permission")) {
            return 403;
        }
        if (msg.includes("already ")) {
            return 409;
        }
        if (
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

export function errorHandler(err: unknown, _req: Request, res: Response, _next: NextFunction): void {
    const statusCode = resolveStatusCode(err);

    if (err instanceof ZodError) {
        res.status(400).json({
            error: "Validation Error",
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
        error: "Internal Server Error",
    });
}
