import type { User } from "../../models/users.model.js";
import type { RegisterUserRequest } from "../../types/types.js";

export type UpdateUserDTO = Partial<Omit<User, "id">>;

export interface IUserRepository {
    findAll(): Promise<User[]>;
    findById(id: string): Promise<User>;
    findByEmail(email: string): Promise<User>;
    findByLogin(login: string): Promise<User>;
    create(data: RegisterUserRequest): Promise<User>;
    update(id: string, data: UpdateUserDTO): Promise<User>;
    delete(id: string): Promise<boolean>;
}
