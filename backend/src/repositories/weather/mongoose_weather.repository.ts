import type { Types } from "mongoose";
import type { CreateWeatherData, IWeatherRepository } from "./weather.repository.js";
import type { Weather } from "../../models/weather.model.js";
import { WeatherModel, type IWeatherDocument } from "../../schemas/weather.schema.js";

type LeanWeather = IWeatherDocument & { _id: Types.ObjectId };

export class MongooseWeatherRepository implements IWeatherRepository {
    private mapToModel(doc: LeanWeather): Weather {
        return {
            id: doc._id.toString(),
            temperature: doc.temperature,
            feelTemperature: doc.feelTemperature,
            pressure: doc.pressure,
            humidity: doc.humidity,
            dewPoint: doc.dewPoint,
            windCurrentSpeed: doc.windCurrentSpeed,
            windGustSpeed: doc.windGustSpeed,
            windDirection: doc.windDirection,
            rainPerHour: doc.rainPerHour,
            indexUV: doc.indexUV,
            pm25: doc.pm25,
            pm10: doc.pm10,
            createdAt: doc.createdAt,
        };
    }

    public async create(data: CreateWeatherData): Promise<Weather> {
        const created = await WeatherModel.create(data);
        return this.mapToModel(created.toObject());
    }

    public async getLatest(): Promise<Weather | null> {
        const latest = await WeatherModel.findOne()
            .sort({ createdAt: -1 })
            .lean<LeanWeather | null>();

        return latest ? this.mapToModel(latest) : null;
    }
}
