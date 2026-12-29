export interface User {
    id: string;
    email: string;
    login: string;
    passwordHash: string;
    birthdate: Date;
    role: string;
    active: boolean;
}

export type PublicUser = Omit<User, "passwordHash">;
