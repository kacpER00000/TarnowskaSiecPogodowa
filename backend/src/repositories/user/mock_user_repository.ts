import type {IUserRepository, UpdateUserDTO} from "./users.repository.js";
import type {User} from "../../models/users.model.js";
import {genSalt, hash} from "bcryptjs";
import type {RegisterUserRequest} from "../../types/types.js";

export class MockUserRepository implements IUserRepository {
    private static numOfUsers = 0;
    constructor(private users: User[] = []) {
        MockUserRepository.numOfUsers = Math.max(MockUserRepository.numOfUsers, users.length);
    }

    async create(data: RegisterUserRequest): Promise<User> {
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


        MockUserRepository.numOfUsers++;
        const user: User = {
            id: MockUserRepository.numOfUsers.toString(),
            email: data.email,
            login: data.login,
            birthdate: data.birthdate,
            passwordHash: hashedPassword,
            role: 'user',
            active: true
        }
        this.users.push(user);
        return Promise.resolve(user);
    }

    delete(id: string): Promise<boolean> {
        const user: User | undefined = this.users.find((user) => user.id === id);
        if(!user) {
            throw new Error("Użytkownik nie istnieje.");
        }
        this.users.splice(this.users.indexOf(user), 1);
        return Promise.resolve(true);
    }

    findAll(): Promise<User[]> {
        return Promise.resolve(this.users);
    }

    findByEmail(email: string): Promise<User> {
        const user = this.users.find((user) => user.email === email);
        if(!user) {
            throw new Error("Użytkownik nie istnieje.");
        }
        return Promise.resolve(user);
    }

    findById(id: string): Promise<User> {
        const user = this.users.find((user) => user.id === id);
        if(!user) {
            throw new Error("Użytkownik nie istnieje.");
        }
        return Promise.resolve(user);
    }

    findByLogin(login: string): Promise<User> {
        const user = this.users.find((user) => user.login === login);
        if(!user) {
            throw new Error("Użytkownik nie istnieje.");
        }
        return Promise.resolve(user);
    }

    update(id: string, data: UpdateUserDTO): Promise<User> {
        const user = this.users.find((user) => user.id === id);
        if(!user) {
            throw new Error("Użytkownik nie istnieje.");
        }

        const updatedUser = {
            ...user,
            ...data
        };
        this.users = this.users.map((user) => updatedUser.id === user.id ? updatedUser : user);
        return Promise.resolve(updatedUser);
    }

}