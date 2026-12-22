import { Router, type NextFunction, type Request, type Response } from "express";
import { register } from "../metrics/index.js";

export class MetricsController {
    public readonly router: Router;

    constructor(){
        this.router = Router();
        this.initializeRoutes();
    }

    private initializeRoutes(){
        this.router.get('/', this.getMetrics);
    }

    public async getMetrics(req: Request, res: Response, next: NextFunction) {
        res.set('Content-Type', register.contentType);
        res.end(await register.metrics());
    }
}