import type { WeatherPrediction } from "../predictor/weather_predictor.js";

export interface Forecast {
    id: string;
    createdAt: Date;
    predictions: WeatherPrediction[];
}
