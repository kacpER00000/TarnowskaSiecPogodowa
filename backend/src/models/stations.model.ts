import type { User } from "./users.model.js";
import type { Mesh } from "./mesh.model.js";

export interface Station {
    id: string;
    name: string;
    lat: number;
    lng: number;
    elevation: number;
    active: boolean;
    ownerId: string | null;
    meshId: string | null;
    owner?: User | null;
    mesh?: Mesh | null;
    createdAt: Date;
    updatedAt: Date;
}
