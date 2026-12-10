export interface WeatherPredictionDTO {
    timestamp: string;
    temperature: number;
    pressure: number;
    humidity: number;
    rainPerHour: number;
}

export interface ForecastDTO {
    id: string;
    createdAt: string;
    predictions: WeatherPredictionDTO[];
}

export interface GetForecastsRangeParams {
    startDate: string | Date;
    endDate?: string | Date;
}
