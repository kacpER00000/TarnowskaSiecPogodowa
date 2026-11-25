import type {IApiKeyRepository} from "./repositories/api_key/api_keys.repository.js";
import {MockApiKeyRepository} from "./repositories/api_key/mock_api_key_repository.js";
import type {IMeshRepository} from "./repositories/mesh/mesh.repository.js";
import {MockMeshRepository} from "./repositories/mesh/mock_mesh_repository.js";
import type {IReadingRepository} from "./repositories/reading/readings.repository.js";
import {MockReadingRepository} from "./repositories/reading/mock_reading_repository.js";
import type {IStationRepository} from "./repositories/station/stations.repository.js";
import {MockStationRepository} from "./repositories/station/mock_station_repository.js";
import type {ITelegramRepository} from "./repositories/telegram/telegram.repository.js";
import {MockTelegramRepository} from "./repositories/telegram/mock_telegram_repository.js";
import type {IUserRepository} from "./repositories/user/users.repository.js";
import {MockUserRepository} from "./repositories/user/mock_user_repository.js";
import {ApiKeyService} from "./services/api_keys.service.js";
import {MeshService} from "./services/mesh.service.js";
import {ReadingService} from "./services/readings.service.js";
import {StationService} from "./services/stations.service.js";
import {TelegramService} from "./services/telegram.service.js";
import {UserService} from "./services/user.service.js";
import {ForecastService} from "./services/forecasts.service.js";
import {WeatherPredictor} from "./predictor/weather_predictor.js";
import type {IForecastRepository} from "./repositories/forecast/forecasts.repository.js";
import {MockForecastRepository} from "./repositories/forecast/mock_forecast_repository.js";
import { ApiKeyController } from "./controllers/api_keys.controller.js";
import { ForecastController } from "./controllers/forecasts.controller.js";
import { MeshController } from "./controllers/mesh.controller.js";
import { ReadingController } from "./controllers/readings.controller.js";
import { StationController } from "./controllers/stations.controller.js";
import { TelegramController } from "./controllers/telegram.controller.js";
import { UserController } from "./controllers/users.controller.js";
import { MongooseApiKeyRepository } from "./repositories/api_key/mongoose_api_key.repository.js";
import { MongooseForecastRepository } from "./repositories/forecast/mongoose_forecast.repository.js";
import { MongooseMeshRepository } from "./repositories/mesh/mongoose_mesh.repository.js";
import { MongooseReadingRepository } from "./repositories/reading/mongoose_reading.repository.js";
import { MongooseStationRepository } from "./repositories/station/mongoose_station.repository.js";
import { MongooseTelegramRepository } from "./repositories/telegram/mongoose_telegram.repository.js";
import { MongooseUserRepository } from "./repositories/user/mongoose_user.repository.js";

//Weather ML model
export const predictor = new WeatherPredictor(12, 6);
await predictor.load('./model/weather_model');

//Repositories

const apiKeyRepository: IApiKeyRepository = new MongooseApiKeyRepository();
const meshRepository: IMeshRepository = new MongooseMeshRepository();
const readingRepository: IReadingRepository = new MongooseReadingRepository();
const stationRepository: IStationRepository = new MongooseStationRepository();
const telegramRepository: ITelegramRepository = new MongooseTelegramRepository();
const userRepository: IUserRepository = new MongooseUserRepository();
const forecastRepository: IForecastRepository = new MongooseForecastRepository();

//Services

export const apiKeyService: ApiKeyService = new ApiKeyService(apiKeyRepository, userRepository, stationRepository);
export const meshService: MeshService = new MeshService(meshRepository, userRepository, stationRepository, apiKeyRepository);
export const readingService: ReadingService = new ReadingService(readingRepository, stationRepository);
export const stationService: StationService = new StationService(stationRepository, userRepository, meshRepository, apiKeyRepository);
export const telegramService: TelegramService = new TelegramService(telegramRepository);
export const userService: UserService = new UserService(userRepository, stationRepository, apiKeyRepository, meshRepository);
export const forecastService: ForecastService = new ForecastService(
  forecastRepository,
  readingRepository,
  predictor
);

//Controllers

export const userController = new UserController(userService);
export const meshController = new MeshController(meshService);
export const stationController = new StationController(stationService);
export const apiKeyController = new ApiKeyController(apiKeyService);
export const readingController = new ReadingController(readingService);
export const forecastController = new ForecastController(forecastService);
export const telegramController = new TelegramController(telegramService);


