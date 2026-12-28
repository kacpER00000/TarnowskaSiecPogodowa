import pino from "pino";

export const logger = pino({
    level: process.env.LOG_LEVEL ?? "info",
    transport: {
        target: "pino-loki",
        options: {
            batching: true,
            interval: 5,
            host: process.env.LOKI_URL ?? "http://localhost:3100",
            labels: {
                app: "weather-station-api",
                env: process.env.NODE_ENV ?? "develop"
            }
        }
    }
});