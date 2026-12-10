import { isValidObjectId, type Types } from "mongoose";
import { genSalt, hash } from "bcryptjs";
import type { IUserRepository, UpdateUserDTO } from "./users.repository.js";
import type { User } from "../../models/users.model.js";
import type { RegisterUserRequest } from "../../types/types.js";
import { UserModel, type IUserDocument } from "../../schemas/users.schema.js";

type LeanUser = IUserDocument & { _id: Types.ObjectId };

export class MongooseUserRepository implements IUserRepository {
    private mapToModel(doc: LeanUser): User {
        return {
            id: doc._id.toString(),
            email: doc.email,
            login: doc.login,
            passwordHash: doc.passwordHash,
            birthdate: doc.birthdate,
            role: doc.role,
            active: doc.active,
        };
    }

    public async create(data: RegisterUserRequest): Promise<User> {
        const normalizedEmail = data.email.trim().toLowerCase();
        const existingEmail = await UserModel.findOne({ email: normalizedEmail }).lean();
        if (existingEmail) {
            throw new Error("Użytkownik z tym adresem e-mail już istnieje.");
        }

        const existingLogin = await UserModel.findOne({ login: data.login.trim() }).lean();
        if (existingLogin) {
            throw new Error("Użytkownik z tym loginem już istnieje.");
        }

        const salt = await genSalt(10);
        const hashedPassword = await hash(data.password, salt);

        const createdUser = await UserModel.create({
            email: normalizedEmail,
            login: data.login.trim(),
            passwordHash: hashedPassword,
            birthdate: data.birthdate,
            role: "user",
            active: true,
        });

        return this.mapToModel(createdUser.toObject());
    }

    public async delete(id: string): Promise<boolean> {
        if (!isValidObjectId(id)) {
            throw new Error("Użytkownik nie istnieje.");
        }
        const deleted = await UserModel.findByIdAndDelete(id).lean();
        if (!deleted) {
            throw new Error("Użytkownik nie istnieje.");
        }
        return true;
    }

    public async findAll(): Promise<User[]> {
        const users = await UserModel.find().lean<LeanUser[]>();
        return users.map((u) => this.mapToModel(u));
    }

    public async findByEmail(email: string): Promise<User> {
        const user = await UserModel.findOne({ email: email.trim().toLowerCase() }).lean<LeanUser | null>();
        if (!user) {
            throw new Error("Użytkownik nie istnieje.");
        }
        return this.mapToModel(user);
    }

    public async findById(id: string): Promise<User> {
        if (!isValidObjectId(id)) {
            throw new Error("Użytkownik nie istnieje.");
        }
        const user = await UserModel.findById(id).lean<LeanUser | null>();
        if (!user) {
            throw new Error("Użytkownik nie istnieje.");
        }
        return this.mapToModel(user);
    }

    public async findByLogin(login: string): Promise<User> {
        const user = await UserModel.findOne({ login: login.trim() }).lean<LeanUser | null>();
        if (!user) {
            throw new Error("Użytkownik nie istnieje.");
        }
        return this.mapToModel(user);
    }

    public async update(id: string, data: UpdateUserDTO): Promise<User> {
        if (!isValidObjectId(id)) {
            throw new Error("Użytkownik nie istnieje.");
        }
        const updatedUser = await UserModel.findByIdAndUpdate(
            id,
            { $set: data },
            { new: true }
        ).lean<LeanUser | null>();

        if (!updatedUser) {
            throw new Error("Użytkownik nie istnieje.");
        }
        return this.mapToModel(updatedUser);
    }
}
