import 'dotenv/config';

export const jwtConfig = {
    jwt_secret: process.env.JWT_SECRET || "YOUR_JWT_SECRET_KEY"
}