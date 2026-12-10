import { z } from "zod";
import type {ApiKey} from "../models/api_keys.model.js";
import type {WeatherPrediction} from "../predictor/weather_predictor.js";

export const RegisterUserSchema = z.object({
    body: z.object({
        email: z.string().email("Nieprawidłowy adres e-mail"),
        login: z.string().min(6, "Login musi mieć co najmniej 6 znaków"),
        password: z.string().min(6, "Hasło musi mieć co najmniej 6 znaków"),
        birthdate: z.coerce.date()
    })
});

export type RegisterUserRequest = z.infer<typeof RegisterUserSchema>["body"];

export interface UserDTO {
    userId: string;
    email: string;
    login: string;
    birthdate: string;
    role: string;
}

export const UpdateUserSchema = z.object({
    body: z.object({
        email: z.string().email("Nieprawidłowy adres e-mail").optional(),
        login: z.string().min(6, "Login musi mieć co najmniej 6 znaków").optional(),
        password: z.string().min(6, "Hasło musi mieć co najmniej 6 znaków").optional(),
        birthdate: z.coerce.date().optional()
    })
})

export type UpdateUserRequest = z.infer<typeof UpdateUserSchema>["body"];

export interface UserListDTO{
    users: UserDTO[];
    page: number;
    pageCount: number;
    last: boolean;
}

export const CreateMeshSchema = z.object({
    body: z.object({
        name: z.string(),
        description: z.string(),
    })
})

export type CreateMeshRequest = z.infer<typeof CreateMeshSchema>["body"];

export const UpdateMeshSchema = z.object({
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
    owner: UserDTO | null;
}

export const CreateApiKeySchema = z.object({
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

export const AddStationSchema = z.object({
    body: z.object({
        name: z.string(),
        lat: z.number(),
        lng: z.number(),
        elevation: z.number(),
        meshId: z.string()
    })
})

export type AddStationRequest = z.infer<typeof AddStationSchema>["body"];

export const UpdateStationSchema = z.object({
    body: z.object({
        name: z.string().optional(),
        lat: z.number().optional(),
        lng: z.number().optional(),
        elevation: z.number().optional(),
        meshId: z.string().nullable().optional(),
    })
});

export type UpdateStationBody = z.infer<typeof UpdateStationSchema>["body"];

export interface StationDTO {
    id: string;
    name: string;
    lat: number;
    lng: number;
    elevation: number;
    active: boolean;
    owner: UserDTO | null;
    mesh: MeshDTO | null;
    createdAt: Date;
    updatedAt: Date;
}

export const AddReadingSchema = z.object({
    body: z.object({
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

export enum MetricType {
    Temperature = "temperature",
    Pressure = "pressure",
    Humidity = "humidity",
    Pm25 = "pm25",
    Pm10 = "pm10",
    RainPerHour = "rainPerHour"
}

export const MetricTypeSchema = z.object({
    metric: z.nativeEnum(MetricType),
})


export interface ChartDataPointDTO {
    createdAt: Date;
    value: number;
}

export const SubscribeTelegramSchema = z.object({
    body: z.object({
        chatId: z.string(),
        intervalMinutes: z.number(),
    })
})

export type SubscribeTelegramRequest = z.infer<typeof SubscribeTelegramSchema>["body"];

export const UpdateTelegramSubscriptionSchema = z.object({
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

export interface WeatherDTO {
    id: string;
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

export interface ForecastDTO {
    id: string;
    createdAt: Date;
    predictions: WeatherPrediction[];
}

export interface JwtPayload {
    userId: string;
    role: string;
}

export interface LoggedUserDTO extends UserDTO {
    role: string;
}

export interface CurrentWeatherDTO {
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