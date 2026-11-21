import { hashSync } from "bcryptjs";
import { add, sub } from "date-fns";
import type { User } from "../models/users.model.js";
import type { Mesh } from "../models/mesh.model.js";
import type { Station } from "../models/stations.model.js";
import type { ApiKey } from "../models/api_keys.model.js";
import type { Reading } from "../models/readings.model.js";
import { MockUserRepository } from "./user/mock_user_repository.js";
import { MockMeshRepository } from "./mesh/mock_mesh_repository.js";
import { MockStationRepository } from "./station/mock_station_repository.js";
import { MockApiKeyRepository } from "./api_key/mock_api_key_repository.js";
import { MockReadingRepository } from "./reading/mock_reading_repository.js";

const now = new Date();

export const mockUsers: User[] = [
    {
        id: "1",
        email: "admin@tarnow-pogoda.pl",
        login: "admin_tarnow",
        passwordHash: hashSync("Admin123!", 10),
        birthdate: new Date("1995-04-12"),
        role: "admin",
        active: true,
    },
    {
        id: "2",
        email: "jan.kowalski@example.com",
        login: "jankowalski",
        passwordHash: hashSync("User123!", 10),
        birthdate: new Date("1999-08-23"),
        role: "user",
        active: true,
    },
    {
        id: "3",
        email: "anna.nowak@example.com",
        login: "annanowak",
        passwordHash: hashSync("User123!", 10),
        birthdate: new Date("2001-11-05"),
        role: "user",
        active: true,
    },
];

export const mockMeshes: Mesh[] = [
    {
        id: "1",
        name: "Tarnów - Centrum i Śródmieście",
        description: "Główna sieć stacji pogodowych monitorująca centrum Tarnowa i okolice Rynku.",
        ownerId: "1",
        createdAt: sub(now, { days: 30 }),
        updatedAt: sub(now, { days: 5 }),
    },
    {
        id: "2",
        name: "Tarnów - Mościce i Zachód",
        description: "Sieć pomiarowa obejmująca zachodnią część miasta oraz dzielnicę przemysłową.",
        ownerId: "2",
        createdAt: sub(now, { days: 20 }),
        updatedAt: sub(now, { days: 2 }),
    },
];

export const mockStations: Station[] = [
    {
        id: "1",
        name: "Tarnów - Rynek",
        lat: 50.0121,
        lng: 20.9886,
        elevation: 225,
        active: true,
        ownerId: "1",
        meshId: "1",
        createdAt: sub(now, { days: 28 }),
        updatedAt: sub(now, { days: 1 }),
    },
    {
        id: "2",
        name: "Tarnów - Góra Św. Marcina",
        lat: 49.9912,
        lng: 21.0075,
        elevation: 384,
        active: true,
        ownerId: "2",
        meshId: "1",
        createdAt: sub(now, { days: 25 }),
        updatedAt: sub(now, { days: 1 }),
    },
    {
        id: "3",
        name: "Tarnów - Mościce",
        lat: 50.0108,
        lng: 20.9167,
        elevation: 198,
        active: true,
        ownerId: "2",
        meshId: "2",
        createdAt: sub(now, { days: 18 }),
        updatedAt: sub(now, { days: 1 }),
    },
    {
        id: "4",
        name: "Tarnów - Krzyż (Testowa)",
        lat: 50.0415,
        lng: 20.9961,
        elevation: 245,
        active: false,
        ownerId: "3",
        meshId: "1",
        createdAt: sub(now, { days: 10 }),
        updatedAt: sub(now, { days: 10 }),
    },
];

export const MOCK_RAW_API_KEYS = {
    station1: "test_stacja_rynek_secret_key_1",
    station2: "test_stacja_marcinka_secret_key_2",
    station3: "test_stacja_moscice_secret_key_3",
    unassigned: "test_nieprzypisany_secret_key_4",
};

export const mockApiKeys: ApiKey[] = [
    {
        id: "1",
        keyHash: hashSync(MOCK_RAW_API_KEYS.station1, 10),
        stationId: "1",
        userId: "1",
        createdAt: sub(now, { days: 28 }),
        expiresAt: add(now, { months: 2 }),
        revokedAt: null,
        lastUsedAt: sub(now, { hours: 1 }),
    },
    {
        id: "2",
        keyHash: hashSync(MOCK_RAW_API_KEYS.station2, 10),
        stationId: "2",
        userId: "2",
        createdAt: sub(now, { days: 25 }),
        expiresAt: add(now, { months: 2 }),
        revokedAt: null,
        lastUsedAt: sub(now, { hours: 1 }),
    },
    {
        id: "3",
        keyHash: hashSync(MOCK_RAW_API_KEYS.station3, 10),
        stationId: "3",
        userId: "2",
        createdAt: sub(now, { days: 18 }),
        expiresAt: add(now, { months: 3 }),
        revokedAt: null,
        lastUsedAt: sub(now, { hours: 2 }),
    },
    {
        id: "4",
        keyHash: hashSync(MOCK_RAW_API_KEYS.unassigned, 10),
        stationId: null,
        userId: "3",
        createdAt: sub(now, { days: 5 }),
        expiresAt: add(now, { months: 3 }),
        revokedAt: null,
        lastUsedAt: sub(now, { days: 5 }),
    },
];

export const mockReadings: Reading[] = [
    {
        id: "1",
        stationId: "1",
        temperature: 7.5,
        feelTemperature: 5.2,
        pressure: 1016,
        humidity: 78,
        dewPoint: 3.9,
        windCurrentSpeed: 3.4,
        windGustSpeed: 6.1,
        windDirection: 240,
        rainPerHour: 0,
        indexUV: 1,
        pm25: 18,
        pm10: 32,
        createdAt: sub(now, { hours: 6 }),
    },
    {
        id: "2",
        stationId: "1",
        temperature: 9.2,
        feelTemperature: 7.4,
        pressure: 1018,
        humidity: 72,
        dewPoint: 4.4,
        windCurrentSpeed: 2.8,
        windGustSpeed: 5.0,
        windDirection: 250,
        rainPerHour: 0,
        indexUV: 2,
        pm25: 14,
        pm10: 26,
        createdAt: sub(now, { hours: 1 }),
    },
    {
        id: "3",
        stationId: "2",
        temperature: 6.1,
        feelTemperature: 2.9,
        pressure: 1014,
        humidity: 82,
        dewPoint: 3.2,
        windCurrentSpeed: 5.2,
        windGustSpeed: 9.8,
        windDirection: 260,
        rainPerHour: 0.4,
        indexUV: 1,
        pm25: 10,
        pm10: 19,
        createdAt: sub(now, { hours: 2 }),
    },
    {
        id: "4",
        stationId: "3",
        temperature: 8.8,
        feelTemperature: 6.9,
        pressure: 1017,
        humidity: 75,
        dewPoint: 4.6,
        windCurrentSpeed: 3.1,
        windGustSpeed: 5.8,
        windDirection: 230,
        rainPerHour: 0,
        indexUV: 2,
        pm25: 24,
        pm10: 41,
        createdAt: sub(now, { hours: 1 }),
    },
];

export function seedMockRepositories() {
    const userRepository = new MockUserRepository([...mockUsers]);
    const meshRepository = new MockMeshRepository([...mockMeshes]);
    const stationRepository = new MockStationRepository([...mockStations]);
    const apiKeyRepository = new MockApiKeyRepository([...mockApiKeys]);
    const readingRepository = new MockReadingRepository([...mockReadings]);

    return {
        userRepository,
        meshRepository,
        stationRepository,
        apiKeyRepository,
        readingRepository,
    };
}
