import type { NextFunction, Request, Response } from "express"
import 'dotenv/config';
import type { JwtPayload } from "../types/types.js"

import jwt from 'jsonwebtoken';
import { jwtConfig } from "../config/jwt.config.js";

export const verifyToken = (req: Request, res: Response, next: NextFunction) => {
    const token = req.cookies.access_token;
    if(!token){
        return res.status(401).json({ message: 'Authentication required. No token provided.' });
    }
    try{
        const decoded = jwt.verify(token, jwtConfig.jwt_secret);
        if(typeof decoded === 'string' || typeof decoded.userId !== 'string' || typeof decoded.role !== 'string'){
            return res.status(403).json({ message: 'Invalid or expired token' })
        }
        req.access_token = {
            userId: decoded.userId,
            role: decoded.role
        } as JwtPayload
        next();
    } catch {
        res.clearCookie('access_token', {
            httpOnly: true,
            secure: true,
            sameSite: 'strict',
            path: '/',
        });
        return res.status(403).json({ message: 'Invalid or expired token' });
    }
}

