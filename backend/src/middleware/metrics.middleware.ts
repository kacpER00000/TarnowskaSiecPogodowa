import type { NextFunction, Request, Response } from "express";
import { activeConnections, httpRequestDurationMs, httpRequestsTotal } from "../metrics/index.js";

export const metricsMiddleware = (req: Request, res: Response, next: NextFunction) => {
    const startMs = Date.now();
    activeConnections.inc();

    res.on('finish', () => {
        const durationMs = Date.now() - startMs;

        const rawRoute = req.route?.path;
        const route = Array.isArray(rawRoute) ? rawRoute[0] : (rawRoute ?? req.path);
        const labels = {
            method: req.method,
            route,
            status_code: String(res.statusCode)
        }

        httpRequestsTotal.inc(labels);
        httpRequestDurationMs.observe(labels, durationMs);
        activeConnections.dec();
    })
    next();
}