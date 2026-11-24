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

//Weather ML model
export const predictor = new WeatherPredictor(12, 6);
await predictor.load('./model/weather_model');

//Repositories

const apiKeyRepository: IApiKeyRepository = new MockApiKeyRepository();
const meshRepository: IMeshRepository = new MockMeshRepository();
const readingRepository: IReadingRepository = new MockReadingRepository();
const stationRepository: IStationRepository = new MockStationRepository();
const telegramRepository: ITelegramRepository = new MockTelegramRepository();
const userRepository: IUserRepository = new MockUserRepository();
const forecastRepository: IForecastRepository = new MockForecastRepository();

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



