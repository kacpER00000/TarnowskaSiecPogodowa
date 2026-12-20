import "dotenv/config";

export const dbConfig = {
    uri: process.env.MONGODB_URI || "mongodb://localhost:27017/weather-db",
    options: {
        serverSelectionTimeoutMS: 5000,
    },
};
