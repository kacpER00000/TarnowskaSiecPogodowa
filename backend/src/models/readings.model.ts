export interface Reading {
    id: string;
    stationId: string;
    temperature: number;
    feelTemperature: number;
    pressure: number;
    humidity: number;
    dewPoint: number;
    windCurrentSpeed: number;
    windGustSpeed: number;
    windDirection: number;
    rainPerHour: number;
    indexUV: number;
    pm25: number;
    pm10: number;
    createdAt: Date;
}
