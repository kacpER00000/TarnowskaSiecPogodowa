import { Schema, model } from "mongoose";

export interface IUserDocument {
    email: string;
    login: string;
    passwordHash: string;
    birthdate: Date;
    role: string;
    active: boolean;
}

const userSchema = new Schema<IUserDocument>({
    email: { type: String, required: true, unique: true, trim: true, lowercase: true },
    login: { type: String, required: true, unique: true, trim: true },
    passwordHash: { type: String, required: true },
    birthdate: { type: Date, required: true },
    role: { type: String, required: true, default: "user" },
    active: { type: Boolean, required: true, default: true },
});

export const UserModel = model<IUserDocument>("User", userSchema, "users");
