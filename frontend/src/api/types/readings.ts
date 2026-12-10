export enum MetricType {
    Temperature = "temperature",
    Pressure = "pressure",
    Humidity = "humidity",
    Pm25 = "pm25",
    Pm10 = "pm10",
    RainPerHour = "rainPerHour",
}

export interface ChartDataPointDTO {
    createdAt: string;
    value: number;
}

export interface ReadingDTO {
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
    createdAt: string;
}

export interface AddReadingRequest {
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
}

export interface GetLatestReadingsParams {
    hours?: number;
}

export interface GetReadingsRangeParams {
    metricType: MetricType;
    startDate: string | Date;
    endDate?: string | Date;
}
