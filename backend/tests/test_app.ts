import express from "express";
import cookieParser from "cookie-parser";
import jwt from "jsonwebtoken";
import { hashSync } from "bcryptjs";
import type { Server } from "node:http";
import type { AddressInfo } from "node:net";
import { add } from "date-fns";

import { MockUserRepository } from "../src/repositories/user/mock_user_repository.js";
import { MockMeshRepository } from "../src/repositories/mesh/mock_mesh_repository.js";
import { MockStationRepository } from "../src/repositories/station/mock_station_repository.js";
import { MockApiKeyRepository } from "../src/repositories/api_key/mock_api_key_repository.js";
import { MockReadingRepository } from "../src/repositories/reading/mock_reading_repository.js";
import { MockForecastRepository } from "../src/repositories/forecast/mock_forecast_repository.js";
import { MockWeatherRepository } from "../src/repositories/weather/mock_weather.repository.js";

import { UserService } from "../src/services/user.service.js";
import { MeshService } from "../src/services/mesh.service.js";
import { StationService } from "../src/services/stations.service.js";
import { ApiKeyService } from "../src/services/api_keys.service.js";
import { ReadingService } from "../src/services/readings.service.js";
import { ForecastService } from "../src/services/forecasts.service.js";
import { WeatherService } from "../src/services/weather.service.js";
import { WeatherPredictor } from "../src/predictor/weather_predictor.js";

import { AuthController } from "../src/controllers/auth.controller.js";
import { UserController } from "../src/controllers/users.controller.js";
import { MeshController } from "../src/controllers/mesh.controller.js";
import { StationController } from "../src/controllers/stations.controller.js";
import { ApiKeyController } from "../src/controllers/api_keys.controller.js";
import { ReadingController } from "../src/controllers/readings.controller.js";
import { ForecastController } from "../src/controllers/forecasts.controller.js";
import { WeatherController } from "../src/controllers/weather.controller.js";
import { errorHandler } from "../src/controllers/error_handler.js";
import { jwtConfig } from "../src/config/jwt.config.js";

import type { User } from "../src/models/users.model.js";
import type { Forecast } from "../src/models/forecasts.model.js";

export interface TestContext {
    baseUrl: string;
    server: Server;
    adminUser: User;
    regularUser: User;
    otherUser: User;
    adminCookie: string;
    userCookie: string;
    otherUserCookie: string;
    close: () => Promise<void>;
}

export function makeAuthCookie(userId: string, role: string): string {
    const token = jwt.sign({ userId, role }, jwtConfig.jwtSecret, { expiresIn: "1h" });
    return `access_token=${token}`;
}

export async function createTestApp(options?: { seedForecast?: boolean }): Promise<TestContext> {
    const adminUser: User = {
        id: "1001",
        email: "admin@test.pl",
        login: "admin_user",
        passwordHash: hashSync("Admin123!", 10),
        birthdate: new Date("1995-01-01"),
        role: "admin",
        active: true,
    };

    const regularUser: User = {
        id: "1002",
        email: "user@test.pl",
        login: "regular_user",
        passwordHash: hashSync("User123!", 10),
        birthdate: new Date("1998-05-15"),
        role: "user",
        active: true,
    };

    const otherUser: User = {
        id: "1003",
        email: "other@test.pl",
        login: "other_user",
        passwordHash: hashSync("Other123!", 10),
        birthdate: new Date("2000-09-20"),
        role: "user",
        active: true,
    };

    const initialForecasts: Forecast[] = options?.seedForecast
        ? [
              {
                  id: "5001",
                  createdAt: new Date(),
                  predictions: Array.from({ length: 6 }, (_, i) => ({
                      timestamp: add(new Date(), { hours: i + 1 }),
                      temperature: 10 + i * 0.5,
                      pressure: 1015,
                      humidity: 70,
                      rainPerHour: 0,
                  })),
              },
          ]
        : [];

    const userRepo = new MockUserRepository([adminUser, regularUser, otherUser]);
    const meshRepo = new MockMeshRepository([], userRepo);
    const stationRepo = new MockStationRepository([], userRepo, meshRepo);
    const apiKeyRepo = new MockApiKeyRepository([]);
    const readingRepo = new MockReadingRepository([]);
    const forecastRepo = new MockForecastRepository(initialForecasts);
    const weatherRepo = new MockWeatherRepository([]);

    const predictor = new WeatherPredictor(12, 6);

    const userService = new UserService(userRepo, stationRepo, apiKeyRepo, meshRepo);
    const meshService = new MeshService(meshRepo, userRepo, stationRepo, apiKeyRepo);
    const stationService = new StationService(stationRepo, userRepo, meshRepo, apiKeyRepo);
    const apiKeyService = new ApiKeyService(apiKeyRepo, userRepo, stationRepo);
    const readingService = new ReadingService(readingRepo, stationRepo);
    const forecastService = new ForecastService(forecastRepo, readingRepo, predictor);
    const weatherService = new WeatherService(weatherRepo, stationRepo, readingRepo);

    const app = express();
    app.use(express.json());
    app.use(cookieParser());

    app.use("/api/auth", new AuthController(userService).router);
    app.use("/api/users", new UserController(userService).router);
    app.use("/api/meshes", new MeshController(meshService).router);
    app.use("/api/stations", new StationController(stationService).router);
    app.use("/api/api-keys", new ApiKeyController(apiKeyService).router);
    app.use("/api/readings", new ReadingController(readingService, apiKeyService).router);
    app.use("/api/forecasts", new ForecastController(forecastService).router);
    app.use("/api/weather", new WeatherController(weatherService).router);

    app.use(errorHandler);

    const server = await new Promise<Server>((resolve) => {
        const srv = app.listen(0, "127.0.0.1", () => resolve(srv));
    });

    const address = server.address() as AddressInfo;
    const baseUrl = `http://127.0.0.1:${address.port}`;

    return {
        baseUrl,
        server,
        adminUser,
        regularUser,
        otherUser,
        adminCookie: makeAuthCookie(adminUser.id, adminUser.role),
        userCookie: makeAuthCookie(regularUser.id, regularUser.role),
        otherUserCookie: makeAuthCookie(otherUser.id, otherUser.role),
        close: () =>
            new Promise<void>((resolve, reject) => {
                server.close((err) => (err ? reject(err) : resolve()));
            }),
    };
}
