import "express";
import type { JwtPayload } from "./types.js";

declare global {
    namespace Express {
        interface Request {
            accessToken?: JwtPayload;
        }
    }
}
