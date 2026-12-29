import type { Mesh } from "./mesh.model.js";
import type { PublicUser } from "./users.model.js";

export interface Station {
    id: string;
    name: string;
    lat: number;
    lng: number;
    elevation: number;
    active: boolean;
    ownerId: string | null;
    meshId: string | null;
    owner?: PublicUser | null;
    mesh?: Mesh | null;
    createdAt: Date;
    updatedAt: Date;
}
