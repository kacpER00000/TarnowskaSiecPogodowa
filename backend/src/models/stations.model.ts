export interface Station {
  id: string;
  name: string;
  lat: number;
  lng: number;
  elevation: number;
  active: boolean;
  ownerId: string;
  meshId: string;
  createdAt: Date;
  updatedAt: Date;
}
