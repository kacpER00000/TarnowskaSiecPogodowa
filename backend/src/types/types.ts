import { z } from "zod";
import type {ApiKey} from "../models/api_keys.model.js";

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
