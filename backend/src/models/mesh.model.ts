import type { PublicUser, User } from "./users.model.js";

export interface Mesh {
    id: string;
    name: string;
    description: string;
    ownerId: string | null;
    owner?: PublicUser | null;
    createdAt: Date;
    updatedAt: Date;
}
