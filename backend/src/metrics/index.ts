import client from "prom-client"

export const register = new client.Registry();
client.collectDefaultMetrics({register});

export const httpRequestsTotal = new client.Counter({
    name: 'http_request_total',
    help: 'Łączna liczba żądań HTTP',
    labelNames: ['method', 'route', 'status_code'],
    registers: [register]
});

export const httpRequestDurationMs = new client.Histogram({
    name: 'http_request_duration_ms',
    help: 'Czas trwania żądania HTTP w milisekundach',
    labelNames: ['method', 'route', 'status_code'],
    buckets: [5,10,25,50,100,250,500, 1000, 2500],
    registers: [register]
});

export const activeConnections = new client.Gauge({
    name: 'active_connections',
    help: 'Liczba aktualnie obsługiwanych połączeń',
    registers: [register]
});

export const weatherReadingsTotal = new client.Counter({
    name: 'weather_readings_total',
    help: 'Łączna liczba odczytów z wszystkich stacji',
    labelNames: ["status"],
    registers: [register]
});

export const weatherStationsActive = new client.Gauge({
    name: 'active_stations',
    help: 'Liczba aktywnych stacji',
    registers: [register]
});

export const cronJobExecutionsTotal = new client.Counter({
    name: 'cron_job_executions_total',
    help: 'Łączna liczba wywołań zadań cron',
    labelNames: ['job', 'status'],
    registers: [register]
});

export const cronJobDurationSeconds = new client.Histogram({
    name: 'cron_job_duration_seconds',
    help: 'Czas trawania zadań cron',
    labelNames: ['job'],
    registers: [register]
});

export const telegramCommandsTotal = new client.Counter({
    name: 'telegram_commands_total',
    help: 'Liczba użyć komend Telegrama',
    labelNames: ['command', 'status'],
    registers: [register]
});

export const telegramNotificationsSentTotal = new client.Counter({
    name: 'telegram_notifications_sent_total',
    help: 'Liczba wysłanych wiadomości do subskrybentów',
    labelNames: ['status'],
    registers: [register]
});

export const socketIOConnectedClients = new client.Gauge({
    name: 'socket_io_connected_clients',
    help: 'Aktualna liczba podłączonych klientów',
    registers: [register]
});

export const socketIOEventsEmittedTotal = new client.Counter({
    name: 'socket_io_events_emitted_total',
    help: 'Liczba wyemitowanych eventów',
    labelNames: ["event"],
    registers: [register]
});

export const authFailuresTotal = new client.Counter({
    name: 'auth_failures_total',
    help: 'Liczba odrzuconych żądań z powodu złych poświadczeń',
    labelNames: ["reason"],
    registers: [register]
});

export const forecastGenerationDurationSeconds = new client.Histogram({
    name: 'forecast_generation_duration_seconds',
    help: 'Czasy generowania prognoz',
    registers: [register]
});

export const forecastLastSuccessTimestampSeconds = new client.Gauge({
    name: 'forecast_last_success_timestamp_seconds',
    help: 'Ilość sekund od ostatniego poprawnego wygenerowania',
    registers: [register]
})




