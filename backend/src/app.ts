import express from 'express';
import 'dotenv/config';
import { Telegraf } from "telegraf";
import cors from 'cors';
import type { MeshDTO, StationDTO } from "./types/types.js";
import { schedule } from "node-cron";
import {
    apiKeyService,
    forecastService,
    meshService,
    readingService,
    stationService,
    telegramService,
    userService
} from "./containers.js";
import { format } from "date-fns";
import { UserController } from "./controllers/users.controller.js";
import { MeshController } from "./controllers/mesh.controller.js";
import { StationController } from "./controllers/stations.controller.js";
import { ApiKeyController } from "./controllers/api_keys.controller.js";
import { ReadingController } from "./controllers/readings.controller.js";
import { ForecastController } from "./controllers/forecasts.controller.js";
import { TelegramController } from "./controllers/telegram.controller.js";
import { errorHandler } from "./controllers/error_handler.js";
import { initSocket } from "./socket.js";
import * as http from "node:http";

const app = express();

app.use(cors());
app.use(express.json());

const userController = new UserController(userService);
const meshController = new MeshController(meshService);
const stationController = new StationController(stationService);
const apiKeyController = new ApiKeyController(apiKeyService);
const readingController = new ReadingController(readingService);
const forecastController = new ForecastController(forecastService);
const telegramController = new TelegramController(telegramService);

app.use("/api/users", userController.router);
app.use("/api/meshes", meshController.router);
app.use("/api/stations", stationController.router);
app.use("/api/api-keys", apiKeyController.router);
app.use("/api/readings", readingController.router);
app.use("/api/forecasts", forecastController.router);
app.use("/api/telegram-subscriptions", telegramController.router);

app.use(errorHandler);

const httpServer = http.createServer(app);
const io = initSocket(httpServer);

io.on("connection", (socket) => {
    console.log(`Socket ${socket.id} connected.`);
    socket.on("join-station", async (stationId: string) => {
        try {
            await stationService.getById(stationId);
            socket.join(`station:${stationId}`);
            console.log(`Socket ${socket.id} joined station room:${stationId}`);
        } catch (err) {
            console.error(`Socket ${socket.id} failed to join station:${stationId}`, err);
            socket.emit("station-error", {
                message: err instanceof Error ? err.message : "Failed to join station room.",
            });
        }
    });

    socket.on("leave-station", (stationId: string) => {
        socket.leave(`station:${stationId}`);
        console.log(`Socket ${socket.id} left station room:${stationId}`);
    });
});

const PORT = Number(process.env.PORT) || 8000;
httpServer.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}.`);
});

const bot = new Telegraf(process.env.TELEGRAM_TOKEN ?? " ");

bot.launch();

const buildForecastMessage = async (): Promise<string | null> => {
    const forecast = await forecastService.getLatestForecast();
    if (!forecast || forecast.predictions.length === 0) {
        return null;
    }

    const lines = forecast.predictions.map(
        (prediction) =>
            `🕒 ${format(new Date(prediction.timestamp), 'HH:mm')}\n` +
            `  • Temperature: ${prediction.temperature.toFixed(1)} °C\n` +
            `  • Pressure: ${prediction.pressure.toFixed(0)} hPa\n` +
            `  • Humidity: ${prediction.humidity.toFixed(0)} %\n` +
            `  • Rain per hour: ${prediction.rainPerHour.toFixed(2)} mm`
    );

    return `🌤 Weather forecast for Tarnów:\n\n${lines.join('\n\n')}`;
};

bot.command('weather', async (ctx) => {
    try {
        const msg = await buildForecastMessage();
        if (!msg) {
            return await ctx.reply("No weather forecast available for Tarnów.");
        }
        await ctx.reply(msg);
    } catch (err) {
        console.error("Error in /weather:", err);
        await ctx.reply("An error occurred while fetching the weather forecast.");
    }
});

bot.command('meshes', async (ctx) => {
    try {
        const meshes: MeshDTO[] = await meshService.getAll();
        if (!meshes || meshes.length === 0) {
            return await ctx.reply("No weather meshes available.");
        }

        const msg = meshes
            .map(
                (mesh) =>
                    `🌐 ${mesh.name}\n` +
                    `  • ID: ${mesh.id}\n` +
                    `  • Description: ${mesh.description}`
            )
            .join('\n\n');

        await ctx.reply(`Weather meshes:\n\n${msg}`);
    } catch (err) {
        console.error("Error in /meshes:", err);
        await ctx.reply("An error occurred while fetching weather meshes.");
    }
});

bot.command('stations', async (ctx) => {
    const meshId = ctx.payload.trim();
    if (!meshId) {
        return await ctx.reply("Please provide a mesh ID. Usage: /stations <meshId>");
    }

    try {
        const stations: StationDTO[] = await stationService.getByMeshId(meshId);
        if (!stations || stations.length === 0) {
            return await ctx.reply(`No weather stations found in mesh ${meshId}.`);
        }

        const msg = stations
            .map(
                (station) =>
                    `📍 ${station.name}\n` +
                    `  • ID: ${station.id}\n` +
                    `  • Status: ${station.active ? 'Active' : 'Inactive'}\n` +
                    `  • Coordinates: ${station.lat}, ${station.lng}\n` +
                    `  • Elevation: ${station.elevation} m\n` +
                    `  • Mesh ID: ${station.meshId}`
            )
            .join('\n\n');

        await ctx.reply(`Weather stations in mesh ${meshId}:\n\n${msg}`);
    } catch (err) {
        console.error("Error in /stations:", err);
        await ctx.reply("An error occurred while fetching weather stations.");
    }
});

bot.command('latest_readings', async (ctx) => {
    const stationId = ctx.payload.trim();
    if (!stationId) {
        return await ctx.reply("Please provide a station ID. Usage: /latest_readings <stationId>");
    }

    try {
        const latestReadings = await readingService.getLatestByStationId(stationId);
        if (!latestReadings || latestReadings.length === 0) {
            return await ctx.reply(`No recent readings found for station ${stationId}.`);
        }

        const msg = latestReadings
            .map(
                (reading) =>
                    `🕒 ${format(new Date(reading.createdAt), 'dd-MM-yyyy HH:mm')}\n` +
                    `  • Temperature: ${reading.temperature} °C (feels like ${reading.feelTemperature} °C)\n` +
                    `  • Pressure: ${reading.pressure} hPa\n` +
                    `  • Humidity: ${reading.humidity} %\n` +
                    `  • Dew point: ${reading.dewPoint} °C\n` +
                    `  • Wind: ${reading.windCurrentSpeed} m/s (gusts: ${reading.windGustSpeed} m/s, dir: ${reading.windDirection}°)\n` +
                    `  • Rain per hour: ${reading.rainPerHour} mm\n` +
                    `  • UV Index: ${reading.indexUV}\n` +
                    `  • Air quality: PM2.5: ${reading.pm25} µg/m³, PM10: ${reading.pm10} µg/m³`
            )
            .join('\n\n');

        await ctx.reply(`📊 Latest readings for station ${stationId}:\n\n${msg}`);
    } catch (err) {
        if (err instanceof Error) {
            return await ctx.reply(err.message);
        }
        await ctx.reply("An error occurred while fetching the latest readings.");
    }
});

bot.command('subscribe', async (ctx) => {
    const chatId = ctx.chat.id;
    const intervalMinutes = parseInt(ctx.payload.trim(), 10);

    if (isNaN(intervalMinutes) || intervalMinutes <= 0) {
        return await ctx.reply("Please provide a valid interval in minutes. Usage: /subscribe <minutes>");
    }

    try {
        await telegramService.subscribe({ chatId: chatId.toString(), intervalMinutes });
        await ctx.reply(`Successfully subscribed to weather forecast updates (every ${intervalMinutes} min).`);
    } catch (err) {
        if (err instanceof Error) {
            return await ctx.reply(err.message);
        }
        await ctx.reply("An error occurred during the subscribe operation.");
    }
});

bot.command('update_subscription', async (ctx) => {
    const chatId = ctx.chat.id;
    const newIntervalMinutes = parseInt(ctx.payload.trim(), 10);

    if (isNaN(newIntervalMinutes) || newIntervalMinutes <= 0) {
        return await ctx.reply("Please provide a valid interval in minutes. Usage: /update_subscription <minutes>");
    }

    try {
        await telegramService.update(chatId.toString(), { intervalMinutes: newIntervalMinutes });
        await ctx.reply(`Subscription updated (every ${newIntervalMinutes} min).`);
    } catch (err) {
        if (err instanceof Error) {
            return await ctx.reply(err.message);
        }
        await ctx.reply("An error occurred while updating the subscription.");
    }
});

bot.command('unsubscribe', async (ctx) => {
    const chatId = ctx.chat.id;
    try {
        await telegramService.unsubscribe(chatId.toString());
        await ctx.reply("Successfully unsubscribed from weather forecast updates.");
    } catch (err) {
        if (err instanceof Error) {
            return await ctx.reply(err.message);
        }
        await ctx.reply("An error occurred during the unsubscribe operation.");
    }
});

bot.telegram.setMyCommands([
    { command: 'weather', description: 'Check 6-hour weather forecast for Tarnów' },
    { command: 'meshes', description: 'List all available weather meshes' },
    { command: 'stations', description: 'List weather stations in a mesh (/stations <meshId>)' },
    { command: 'latest_readings', description: 'Check latest readings for a station (/latest_readings <stationId>)' },
    { command: 'subscribe', description: 'Subscribe to weather forecast updates (/subscribe <minutes>)' },
    { command: 'update_subscription', description: 'Update subscription interval (/update_subscription <minutes>)' },
    { command: 'unsubscribe', description: 'Unsubscribe from weather forecast updates' },
]);

schedule('* * * * * *', async () => {
    const now = Date.now();
    const subscriptions = await telegramService.getAllActive();
    for (const subscription of subscriptions) {
        const lastSent = subscription.lastSentAt ? subscription.lastSentAt.getTime() : 0;
        const intervalMs = subscription.intervalMinutes * 60 * 1000;

        if (now - lastSent >= intervalMs) {
            const chatId = subscription.chatId;
            try {
                const msg = await buildForecastMessage();
                if (msg) {
                    await bot.telegram.sendMessage(chatId, msg);
                }
                await telegramService.update(chatId, { lastSentAt: new Date(now) });
            } catch (err) {
                console.error("Deliver message error:", err);
            }
        }
    }
});

schedule('* * * * * *', async () => {
    const apiKeys = await apiKeyService.getAll();
    const now = Date.now();
    for (const apiKeyEntry of apiKeys) {
        if (!apiKeyEntry.revokedAt && apiKeyEntry.expiresAt.getTime() <= now) {
            try {
                await apiKeyService.revoke(apiKeyEntry.userId, apiKeyEntry.id);
            } catch (err) {
                console.error(err);
            }
        }
    }
});

schedule('0 0 * * * *', async () => {
    await forecastService.generateNewForecast();
});

const MONTHLY_SIMULATION_RANGES: Record<number, { minTemp: number; maxTemp: number; maxUV: number }> = {
    0:  { minTemp: -6, maxTemp: 3,  maxUV: 1 },
    1:  { minTemp: -4, maxTemp: 5,  maxUV: 2 },
    2:  { minTemp: 1,  maxTemp: 11, maxUV: 4 },
    3:  { minTemp: 6,  maxTemp: 17, maxUV: 6 },
    4:  { minTemp: 11, maxTemp: 22, maxUV: 7 },
    5:  { minTemp: 14, maxTemp: 26, maxUV: 8 },
    6:  { minTemp: 16, maxTemp: 28, maxUV: 8 },
    7:  { minTemp: 15, maxTemp: 27, maxUV: 7 },
    8:  { minTemp: 10, maxTemp: 20, maxUV: 5 },
    9:  { minTemp: 5,  maxTemp: 14, maxUV: 3 },
    10: { minTemp: 1,  maxTemp: 8,  maxUV: 2 },
    11: { minTemp: -4, maxTemp: 4,  maxUV: 1 },
};

const randomBetween = (min: number, max: number, decimals = 1): number =>
    Number((Math.random() * (max - min) + min).toFixed(decimals));

schedule('*/5 * * * *', async () => {
    try {
        const allStations = await stationService.getAll();
        const activeStations = allStations.filter((station) => station.active);

        const month = new Date().getMonth();
        const range = MONTHLY_SIMULATION_RANGES[month] ?? { minTemp: 0, maxTemp: 15, maxUV: 3 };

        for (const station of activeStations) {
            const temperature = randomBetween(range.minTemp, range.maxTemp, 1);
            const feelTemperature = Number((temperature - randomBetween(0, 3, 1)).toFixed(1));
            const humidity = randomBetween(45, 95, 0);
            const dewPoint = Number((temperature - (100 - humidity) / 5).toFixed(1));
            const windCurrentSpeed = randomBetween(0.5, 8, 1);
            const windGustSpeed = Number((windCurrentSpeed + randomBetween(0.5, 5, 1)).toFixed(1));
            const isRaining = Math.random() < 0.25;

            await readingService.create({
                stationId: station.id,
                temperature,
                feelTemperature,
                pressure: randomBetween(995, 1028, 0),
                humidity,
                dewPoint,
                windCurrentSpeed,
                windGustSpeed,
                windDirection: randomBetween(0, 360, 0),
                rainPerHour: isRaining ? randomBetween(0.2, 5, 1) : 0,
                indexUV: randomBetween(0, range.maxUV, 0),
                pm25: randomBetween(5, 45, 0),
                pm10: randomBetween(10, 75, 0),
            });
        }
        console.log(`Added ${activeStations.length} readings`);
    } catch (err) {
        console.error("Simulation error:", err);
    }
});

process.once('SIGINT', () => {
    bot.stop('SIGINT');
    httpServer.close();
});
process.once('SIGTERM', () => {
    bot.stop('SIGTERM');
    httpServer.close();
});
