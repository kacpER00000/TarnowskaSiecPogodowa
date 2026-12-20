import type { IForecastRepository } from "./forecasts.repository.js";
import type { WeatherPrediction } from "../../predictor/weather_predictor.js";
import type { Forecast } from "../../models/forecasts.model.js";
import { ForecastModel, type IForecastDocument } from "../../schemas/forecasts.schema.js";
import type { Types } from "mongoose";

type LeanForecast = IForecastDocument & { _id: Types.ObjectId };

export class MongooseForecastRepository implements IForecastRepository {
    private mapToModel(doc: LeanForecast): Forecast {
        return {
            id: doc._id.toString(),
            createdAt: doc.createdAt,
            predictions: doc.predictions.map((p) => ({
                timestamp: p.timestamp,
                temperature: p.temperature,
                pressure: p.pressure,
                humidity: p.humidity,
                rainPerHour: p.rainPerHour,
            })),
        };
    }

    public async create(predictions: WeatherPrediction[]): Promise<Forecast> {
        const createdForecast = await ForecastModel.create({ predictions });
        return this.mapToModel(createdForecast.toObject());
    }

    public async findByDatesBetween(startDate: Date, endDate?: Date): Promise<Forecast[]> {
        const effectiveEndDate = endDate ?? new Date();
        const forecasts = await ForecastModel.find({
            createdAt: { $gte: startDate, $lte: effectiveEndDate },
        })
            .sort({ createdAt: -1 })
            .lean<LeanForecast[]>();

        return forecasts.map((forecast) => this.mapToModel(forecast));
    }

    public async findLatest(): Promise<Forecast | null> {
        const latestForecast = await ForecastModel.findOne().sort({ createdAt: -1 }).lean<LeanForecast | null>();

        if (!latestForecast) {
            return null;
        }
        return this.mapToModel(latestForecast);
    }
}
