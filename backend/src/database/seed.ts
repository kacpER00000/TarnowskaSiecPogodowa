import "dotenv/config";
import mongoose from "mongoose";
import { genSalt, hash } from "bcryptjs";
import { add, subHours } from "date-fns";
import { connectToDb } from "./connection.js";
import { UserModel } from "../schemas/users.schema.js";
import { MeshModel } from "../schemas/mesh.schema.js";
import { StationModel } from "../schemas/stations.schema.js";
import { ApiKeyModel } from "../schemas/api_keys.schema.js";
import { ReadingModel } from "../schemas/readings.schema.js";
import { ForecastModel } from "../schemas/forecasts.schema.js";
import { generateApiKey } from "../utils/generate_api_key.js";

const SHOULD_RESET = process.argv.includes("--reset");

const randomBetween = (min: number, max: number, decimals = 1): number =>
    Number((Math.random() * (max - min) + min).toFixed(decimals));

async function hashValue(plain: string): Promise<string> {
    const salt = await genSalt(10);
    return hash(plain, salt);
}

async function seed(): Promise<void> {
    await connectToDb();

    if (SHOULD_RESET) {
        console.log("Czyszczenie istniejących kolekcji (--reset)...");
        await Promise.all([
            ReadingModel.deleteMany({}),
            ApiKeyModel.deleteMany({}),
            StationModel.deleteMany({}),
            MeshModel.deleteMany({}),
            ForecastModel.deleteMany({}),
            UserModel.deleteMany({}),
        ]);
    } else {
        const existingUsers = await UserModel.countDocuments();
        if (existingUsers > 0) {
            console.log(
                "Baza zawiera już dane. Uruchom z flagą --reset (npm run seed:reset), aby wyczyścić i utworzyć dane od nowa."
            );
            await mongoose.disconnect();
            return;
        }
    }

    console.log("Tworzenie użytkowników...");
    const [adminHash, userHash] = await Promise.all([
        hashValue("Admin123!"),
        hashValue("User123!"),
    ]);

    const [adminUser, janUser, annaUser, inactiveUser] = await Promise.all([
        UserModel.create({
            email: "admin@tarnow.pl",
            login: "admin_user",
            passwordHash: adminHash,
            birthdate: new Date("1995-05-15"),
            role: "admin",
            active: true,
        }),
        UserModel.create({
            email: "jan.kowalski@tarnow.pl",
            login: "jan_kowalski",
            passwordHash: userHash,
            birthdate: new Date("1998-03-20"),
            role: "user",
            active: true,
        }),
        UserModel.create({
            email: "anna.nowak@tarnow.pl",
            login: "anna_nowak",
            passwordHash: userHash,
            birthdate: new Date("2000-11-08"),
            role: "user",
            active: true,
        }),
        UserModel.create({
            email: "piotr.zielinski@tarnow.pl",
            login: "piotr_zielinski",
            passwordHash: userHash,
            birthdate: new Date("1992-07-12"),
            role: "user",
            active: false,
        }),
    ]);

    console.log("Tworzenie sieci mesh...");
    const [meshCentrum, meshPolnoc, meshMoscice] = await Promise.all([
        MeshModel.create({
            name: "Tarnów - Centrum",
            description: "Sieć stacji pomiarowych w ścisłym centrum Tarnowa i okolicach Rynku.",
            ownerId: janUser._id,
        }),
        MeshModel.create({
            name: "Tarnów - Północ",
            description: "Sieć pomiarowa obejmująca północne osiedla i okolice Góry św. Marcina.",
            ownerId: annaUser._id,
        }),
        MeshModel.create({
            name: "Tarnów - Mościce",
            description: "Sieć monitoringu pogody i jakości powietrza w dzielnicy Mościce.",
            ownerId: adminUser._id,
        }),
    ]);

    console.log("Tworzenie stacji pogodowych...");
    const [stationRynek, stationPark, stationGora, _stationOsiedle, stationMoscice] =
        await Promise.all([
            StationModel.create({
                name: "Tarnów Rynek",
                lat: 50.0121,
                lng: 20.9886,
                elevation: 210,
                active: true,
                ownerId: janUser._id,
                meshId: meshCentrum._id,
            }),
            StationModel.create({
                name: "Park Strzelecki",
                lat: 50.0185,
                lng: 20.9921,
                elevation: 215,
                active: true,
                ownerId: janUser._id,
                meshId: meshCentrum._id,
            }),
            StationModel.create({
                name: "Góra św. Marcina",
                lat: 49.9928,
                lng: 21.0036,
                elevation: 384,
                active: true,
                ownerId: annaUser._id,
                meshId: meshPolnoc._id,
            }),
            StationModel.create({
                name: "Osiedle Zielone",
                lat: 50.0241,
                lng: 21.0012,
                elevation: 228,
                active: false,
                ownerId: annaUser._id,
                meshId: meshPolnoc._id,
            }),
            StationModel.create({
                name: "Mościce - Azoty",
                lat: 50.0089,
                lng: 20.9347,
                elevation: 202,
                active: true,
                ownerId: adminUser._id,
                meshId: meshMoscice._id,
            }),
        ]);
    void _stationOsiedle;

    console.log("Tworzenie kluczy API...");
    const keySpecs = [
        { label: "Tarnów Rynek", userId: janUser._id, stationId: stationRynek._id },
        { label: "Park Strzelecki", userId: janUser._id, stationId: stationPark._id },
        { label: "Góra św. Marcina", userId: annaUser._id, stationId: stationGora._id },
        { label: "Mościce - Azoty", userId: adminUser._id, stationId: stationMoscice._id },
        { label: "Nieprzypisany (jan_kowalski)", userId: janUser._id, stationId: null },
    ];

    const createdRawKeys: { label: string; apiKey: string }[] = [];
    const expiresAt = add(new Date(), { months: 3 });

    for (const spec of keySpecs) {
        const rawKey = generateApiKey();
        const keyHash = await hashValue(rawKey);
        await ApiKeyModel.create({
            keyHash,
            userId: spec.userId,
            stationId: spec.stationId,
            expiresAt,
            revokedAt: null,
            lastUsedAt: new Date(),
        });
        createdRawKeys.push({ label: spec.label, apiKey: rawKey });
    }

    console.log("Tworzenie odczytów pogodowych (ostatnie 24h dla aktywnych stacji)...");
    const activeStations = [stationRynek, stationPark, stationGora, stationMoscice];
    const now = new Date();
    const readingsToInsert = [];

    for (const station of activeStations) {
        for (let hoursAgo = 23; hoursAgo >= 0; hoursAgo--) {
            const temperature = randomBetween(-2, 8, 1);
            const feelTemperature = Number((temperature - randomBetween(0.5, 2.5, 1)).toFixed(1));
            const humidity = randomBetween(55, 92, 0);
            const dewPoint = Number((temperature - (100 - humidity) / 5).toFixed(1));
            const windCurrentSpeed = randomBetween(0.8, 7.5, 1);
            const windGustSpeed = Number((windCurrentSpeed + randomBetween(0.5, 4.5, 1)).toFixed(1));
            const isRaining = Math.random() < 0.25;

            readingsToInsert.push({
                stationId: station._id,
                temperature,
                feelTemperature,
                pressure: randomBetween(1002, 1024, 0),
                humidity,
                dewPoint,
                windCurrentSpeed,
                windGustSpeed,
                windDirection: randomBetween(0, 360, 0),
                rainPerHour: isRaining ? randomBetween(0.2, 3.5, 1) : 0,
                indexUV: randomBetween(0, 2, 0),
                pm25: randomBetween(8, 42, 0),
                pm10: randomBetween(14, 68, 0),
                createdAt: subHours(now, hoursAgo),
            });
        }
    }
    await ReadingModel.insertMany(readingsToInsert);

    console.log("Tworzenie 6-godzinnej prognozy pogody...");
    const predictions = Array.from({ length: 6 }, (_, index) => ({
        timestamp: add(now, { hours: index + 1 }),
        temperature: randomBetween(0, 6, 1),
        pressure: randomBetween(1008, 1020, 0),
        humidity: randomBetween(60, 88, 0),
        rainPerHour: index % 3 === 0 ? randomBetween(0.2, 1.8, 1) : 0,
    }));

    await ForecastModel.create({ predictions });

    console.log("\n=== Seed zakończony pomyślnie ===");
    console.log(`Użytkownicy: 4 (w tym 1 nieaktywny: ${inactiveUser.login})`);
    console.log("Dane logowania:");
    console.log("  • admin_user      / Admin123!  (role: admin)");
    console.log("  • jan_kowalski    / User123!   (role: user)");
    console.log("  • anna_nowak      / User123!   (role: user)");
    console.log("  • piotr_zielinski / User123!   (role: user, inactive)");
    console.log(`Meshe: 3 | Stacje: 5 (4 aktywne, 1 nieaktywna) | Odczyty: ${readingsToInsert.length} | Prognozy: 1`);
    console.log("Wygenerowane klucze API (do testów POST /api/readings):");
    for (const k of createdRawKeys) {
        console.log(`  • ${k.label}: ${k.apiKey}`);
    }

    await mongoose.disconnect();
}

seed().catch(async (err) => {
    console.error("Błąd podczas seedowania bazy:", err);
    await mongoose.disconnect();
    process.exit(1);
});
