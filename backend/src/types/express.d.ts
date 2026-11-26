import 'express'
import type { JwtPayload } from './types.ts'

declare global {
    namespace Express {
        interface Request {
            access_token?: JwtPayload
        }
    }
}