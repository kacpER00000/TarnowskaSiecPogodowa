import type { Forecast } from "../../models/forecasts.model.js";
import type { WeatherPrediction } from "../../predictor/weather_predictor.js";

export interface IForecastRepository {
    findLatest(): Promise<Forecast | null>;
    findByDatesBetween(startDate: Date, endDate?: Date): Promise<Forecast[]>;
    create(predictions: WeatherPrediction[]): Promise<Forecast>;
}
