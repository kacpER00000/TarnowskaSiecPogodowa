import type { IUserRepository, UpdateUserDTO } from "./users.repository.js";
import type { User } from "../../models/users.model.js";
import { genSalt, hash } from "bcryptjs";
import type { RegisterUserRequest } from "../../types/types.js";

export class MockUserRepository implements IUserRepository {
    private static lastId = 0;

    constructor(private users: User[] = []) {
        MockUserRepository.lastId = Math.max(MockUserRepository.lastId, users.length);
    }

    public async create(data: RegisterUserRequest): Promise<User> {
        const foundUserWithEmail = this.users.find((user) => user.email === data.email);

        if (foundUserWithEmail) {
            throw new Error("Użytkownik z tym adresem e-mail już istnieje.");
        }

        const foundUserWithLogin = this.users.find((user) => user.login === data.login);

        if (foundUserWithLogin) {
            throw new Error("Użytkownik z tym loginem już istnieje.");
        }
        const salt = await genSalt(10);
        const hashedPassword = await hash(data.password, salt);

        MockUserRepository.lastId++;
        const user: User = {
            id: MockUserRepository.lastId.toString(),
            email: data.email,
            login: data.login,
            birthdate: data.birthdate,
            passwordHash: hashedPassword,
            role: "user",
            active: true,
        };
        this.users.push(user);
        return Promise.resolve(user);
    }

    public delete(id: string): Promise<boolean> {
        const user = this.users.find((item) => item.id === id);
        if (!user) {
            throw new Error("Użytkownik nie istnieje.");
        }
        this.users.splice(this.users.indexOf(user), 1);
        return Promise.resolve(true);
    }

    public findAll(): Promise<User[]> {
        return Promise.resolve(this.users);
    }

    public findByEmail(email: string): Promise<User> {
        const user = this.users.find((item) => item.email === email);
        if (!user) {
            throw new Error("Użytkownik nie istnieje.");
        }
        return Promise.resolve(user);
    }

    public findById(id: string): Promise<User> {
        const user = this.users.find((item) => item.id === id);
        if (!user) {
            throw new Error("Użytkownik nie istnieje.");
        }
        return Promise.resolve(user);
    }

    public findByLogin(login: string): Promise<User> {
        const user = this.users.find((item) => item.login === login);
        if (!user) {
            throw new Error("Użytkownik nie istnieje.");
        }
        return Promise.resolve(user);
    }

    public update(id: string, data: UpdateUserDTO): Promise<User> {
        const user = this.users.find((item) => item.id === id);
        if (!user) {
            throw new Error("Użytkownik nie istnieje.");
        }

        const updatedUser = {
            ...user,
            ...data,
        };
        this.users = this.users.map((item) => (updatedUser.id === item.id ? updatedUser : item));
        return Promise.resolve(updatedUser);
    }
}
