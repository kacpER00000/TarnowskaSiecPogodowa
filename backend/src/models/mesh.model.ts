import type { User } from "./users.model.js";

export interface Mesh {
    id: string;
    name: string;
    description: string;
    ownerId: string | null;
    owner?: User | null;
    createdAt: Date;
    updatedAt: Date;
}
