import "dotenv/config";

export const jwtConfig = {
    jwtSecret: process.env.JWT_SECRET || "YOUR_JWT_SECRET_KEY",
};
