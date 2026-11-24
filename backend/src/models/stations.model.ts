export interface Station {
  id: string;
  name: string;
  lat: number;
  lng: number;
  elevation: number;
  active: boolean;
  ownerId: string | null;
  meshId: string | null;
  createdAt: Date;
  updatedAt: Date;
}
