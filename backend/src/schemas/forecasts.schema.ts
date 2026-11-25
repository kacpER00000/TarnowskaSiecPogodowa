import { Schema, model } from "mongoose";
import type { WeatherPrediction } from "../predictor/weather_predictor.js";

export interface IForecastDocument {
    createdAt: Date;
    predictions: WeatherPrediction[];
}

const weatherPredictionSchema = new Schema<WeatherPrediction>(
    {
        timestamp: { type: Date, required: true },
        temperature: { type: Number, required: true },
        pressure: { type: Number, required: true },
        humidity: { type: Number, required: true },
        rainPerHour: { type: Number, required: true },
    },
    { _id: false }
);

const forecastSchema = new Schema<IForecastDocument>(
    {
        predictions: { type: [weatherPredictionSchema], required: true },
    },
    {
        timestamps: { createdAt: true, updatedAt: false },
    }
);

forecastSchema.index({ createdAt: -1 });

export const ForecastModel = model<IForecastDocument>("Forecast", forecastSchema, "forecasts");
