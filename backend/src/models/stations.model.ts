export interface Station {
  id: string;
  name: string;
  location_lat: number;
  location_lng: number;
  elevation: number;
  active: boolean;
  ownerId: string;
  meshId: string;
  createdAt: Date;
  updatedAt: Date;
}
