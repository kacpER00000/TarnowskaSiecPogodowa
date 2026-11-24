export interface Mesh {
  id: string;
  name: string;
  description: string;
  ownerId: string | null;
  createdAt: Date;
  updatedAt: Date;
}
