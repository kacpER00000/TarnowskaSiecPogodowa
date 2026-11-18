import { z } from "zod";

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
