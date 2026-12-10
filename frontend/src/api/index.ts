export {
    API_BASE_URL,
    ApiError,
    apiRequest,
    type ApiRequestOptions,
    type ApiValidationErrorDetail,
} from "./client";

export {
    usersApi,
    getUsers,
    getUserById,
    getLoggedUserInfo,
    updateUser,
    changeUserActiveStatus,
    deleteUser,
} from "./users";

export type {
    UserDTO,
    UserListDTO,
    GetUsersParams,
    UpdateUserRequest,
    ChangeUserActiveStatusRequest,
    ChangeUserActiveStatusResponse,
} from "./types/users";

export {
    authApi,
    registerUser,
    loginUser,
    logoutUser,
} from "./auth";

export type {
    RegisterUserRequest,
    LoginUserRequest,
    AuthMessageResponse,
} from "./types/auth";

export {
    stationsApi,
    getStations,
    getStationById,
    createStation,
    updateStation,
    deleteStation,
} from "./stations";

export type {
    StationDTO,
    GetStationsParams,
    AddStationRequest,
    UpdateStationRequest,
} from "./types/stations";

export {
    meshesApi,
    getMeshes,
    getMeshById,
    createMesh,
    updateMesh,
    deleteMesh,
    deleteStationsFromMesh,
} from "./meshes";

export type {
    MeshDTO,
    GetMeshesParams,
    CreateMeshRequest,
    UpdateMeshRequest,
} from "./types/meshes";

export {
    apiKeysApi,
    getApiKeys,
    getUserApiKeys,
    getApiKeyById,
    createApiKey,
    assignApiKey,
    revokeApiKey,
} from "./api_keys";

export type {
    ApiKeyDTO,
    GetApiKeysParams,
    AssignApiKeyRequest,
} from "./types/api_keys";

export {
    readingsApi,
    getReadingsByStationId,
    getLatestReadingsByStationId,
    getLatestReadingByStationId,
    getReadingsByDateRange,
    createReading,
} from "./readings";

export { MetricType } from "./types/readings";

export type {
    ChartDataPointDTO,
    ReadingDTO,
    AddReadingRequest,
    GetLatestReadingsParams,
    GetReadingsRangeParams,
} from "./types/readings";

export {
    forecastsApi,
    getLatestForecast,
    getForecastsByDateRange,
} from "./forecasts";

export type {
    WeatherPredictionDTO,
    ForecastDTO,
    GetForecastsRangeParams,
} from "./types/forecasts";

export {
    weatherApi,
    getLatestWeather,
    addCurrentWeather,
} from "./weather";

export type { WeatherDTO } from "./types/weather";
