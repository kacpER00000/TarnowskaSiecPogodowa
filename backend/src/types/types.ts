import { z } from "zod";
import type {ApiKey} from "../models/api_keys.model.js";
import type {WeatherPrediction} from "../predictor/weather_predictor.js";

const RegisterUserSchema = z.object({
    body: z.object({
        email: z.string().email("Incorrect email"),
        login: z.string().min(6, "Login must have at least 6 characters"),
        password: z.string().min(6, "Password must have at least 6 characters"),
        birthdate: z.coerce.date()
    })
});

export type RegisterUserRequest = z.infer<typeof RegisterUserSchema>["body"];

export interface UserDTO {
    userId: string;
    email: string;
    login: string;
    birthdate: string;
}

const UpdateUserSchema = z.object({
    body: z.object({
        email: z.string().email("Incorrect email"),
        login: z.string().min(6, "Login must have at least 6 characters"),
        password: z.string().min(6, "Password must have at least 6 characters"),
        birthdate: z.coerce.date()
    })
})

export type UpdateUserRequest = z.infer<typeof UpdateUserSchema>["body"];

export interface UserListDTO{
    users: UserDTO[];
    page: number;
    pageCount: number;
    last: boolean;
}

const CreateMeshSchema = z.object({
    body: z.object({
        name: z.string(),
        description: z.string(),
    })
})

export type CreateMeshRequest = z.infer<typeof CreateMeshSchema>["body"];

const UpdateMeshSchema = z.object({
    body: z.object({
        name: z.string(),
        description: z.string(),
    })
})

export type UpdateMeshRequest = z.infer<typeof UpdateMeshSchema>["body"];

export interface MeshDTO {
    id: string;
    name: string;
    description: string;
    ownerId: string;
}

const CreateApiKeySchema = z.object({
    body: z.object({
        stationId: z.string()
    })
})

export type CreateApiKeyRequest = z.infer<typeof CreateApiKeySchema>["body"];

export interface ApiKeyDTO {
    id: string;
    apiKey?: string;
    keyHash: string;
    stationId: string | null;
    userId: string;
    expiresAt: Date;
    revokedAt: Date | null;
    lastUsedAt: Date;
}

export interface FirstApiKey extends ApiKey{
    apiKey: string
}

const AddStationSchema = z.object({
    body: z.object({
        name: z.string(),
        lat: z.number(),
        lng: z.number(),
        elevation: z.number(),
        meshId: z.string()
    })
})

export type AddStationRequest = z.infer<typeof AddStationSchema>["body"];

export interface StationDTO {
    id: string;
    name: string;
    lat: number;
    lng: number;
    elevation: number;
    active: boolean;
    ownerId: string;
    meshId: string;
    createdAt: Date;
    updatedAt: Date;
}

const AddReadingSchema = z.object({
    body: z.object({
        stationId: z.string(),
        temperature: z.number(),
        feelTemperature: z.number(),
        pressure: z.number(),
        humidity: z.number(),
        dewPoint: z.number(),
        windCurrentSpeed: z.number(),
        windGustSpeed: z.number(),
        windDirection: z.number(),
        rainPerHour: z.number(),
        indexUV: z.number(),
        pm25: z.number(),
        pm10: z.number(),
    })
})

export type AddReadingRequest = z.infer<typeof AddReadingSchema>["body"];

export interface ReadingDTO {
    id: string;
    stationId: string;
    temperature: number;
    feelTemperature: number;
    pressure: number;
    humidity: number;
    dewPoint: number;
    windCurrentSpeed: number;
    windGustSpeed: number;
    windDirection: number;
    rainPerHour: number;
    indexUV: number;
    pm25: number;
    pm10: number;
    createdAt: Date;
}

const SubscribeTelegramSchema = z.object({
    body: z.object({
        chatId: z.string(),
        intervalMinutes: z.number(),
    })
})

export type SubscribeTelegramRequest = z.infer<typeof SubscribeTelegramSchema>["body"];

const UpdateTelegramSubscriptionSchema = z.object({
    body: z.object({
        intervalMinutes: z.number(),
    })
})

export type UpdateTelegramSubscriptionRequest = z.infer<typeof UpdateTelegramSubscriptionSchema>["body"];

export interface TelegramSubscriptionDTO {
    id: string;
    chatId: string;
    intervalMinutes: number;
    active: boolean;
    lastSentAt?: Date;
    createdAt: Date;
}

export interface ForecastDTO {
    id: string;
    createdAt: Date;
    predictions: WeatherPrediction[];
}



