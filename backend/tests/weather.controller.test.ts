import { describe, it, before, after } from "node:test";
import assert from "node:assert/strict";
import { createTestApp, type TestContext } from "./test_app.js";

describe("WeatherController (/api/weather)", () => {
    let ctx: TestContext;
    let rawApiKey: string;

    before(async () => {
        ctx = await createTestApp();

        const meshRes = await fetch(`${ctx.baseUrl}/api/meshes`, {
            method: "POST",
            headers: { "Content-Type": "application/json", Cookie: ctx.userCookie },
            body: JSON.stringify({ name: "Mesh Weather", description: "Opis" }),
        });
        const mesh = (await meshRes.json()) as { id: string };

        const stationRes = await fetch(`${ctx.baseUrl}/api/stations`, {
            method: "POST",
            headers: { "Content-Type": "application/json", Cookie: ctx.userCookie },
            body: JSON.stringify({
                name: "Stacja Pogoda",
                lat: 50.01,
                lng: 20.99,
                elevation: 215,
                meshId: mesh.id,
            }),
        });
        const station = (await stationRes.json()) as { id: string };

        const keyRes = await fetch(`${ctx.baseUrl}/api/api-keys`, {
            method: "POST",
            headers: { Cookie: ctx.userCookie },
        });
        const keyBody = (await keyRes.json()) as { id: string; apiKey: string };
        rawApiKey = keyBody.apiKey;

        await fetch(`${ctx.baseUrl}/api/api-keys/${keyBody.id}/assign`, {
            method: "PUT",
            headers: { "Content-Type": "application/json", Cookie: ctx.userCookie },
            body: JSON.stringify({ stationId: station.id }),
        });
    });

    after(async () => {
        await ctx.close();
    });

    it("GET /api/weather/latest - returns 404 when no weather data exists", async () => {
        const res = await fetch(`${ctx.baseUrl}/api/weather/latest`);
        assert.equal(res.status, 404);
    });

    it("POST /api/weather - returns 401 without authentication and 403 for regular user", async () => {
        const unauthRes = await fetch(`${ctx.baseUrl}/api/weather`, {
            method: "POST",
        });
        assert.equal(unauthRes.status, 401);

        const userRes = await fetch(`${ctx.baseUrl}/api/weather`, {
            method: "POST",
            headers: { Cookie: ctx.userCookie },
        });
        assert.equal(userRes.status, 403);
    });

    it("POST /api/weather - admin computes and stores current weather from active station readings (201 Created)", async () => {
        const readingRes = await fetch(`${ctx.baseUrl}/api/readings`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "x-api-key": rawApiKey,
            },
            body: JSON.stringify({
                temperature: 6.5,
                feelTemperature: 4.5,
                pressure: 1014,
                humidity: 72,
                dewPoint: 2.0,
                windCurrentSpeed: 3.0,
                windGustSpeed: 5.0,
                windDirection: 180,
                rainPerHour: 0,
                indexUV: 1,
                pm25: 12,
                pm10: 22,
            }),
        });
        assert.equal(readingRes.status, 201);

        const res = await fetch(`${ctx.baseUrl}/api/weather`, {
            method: "POST",
            headers: { Cookie: ctx.adminCookie },
        });
        assert.equal(res.status, 201);
        const body = (await res.json()) as {
            id: string;
            temperature: number;
            pressure: number;
            windDirection: number;
        };
        assert.ok(body.id);
        assert.equal(body.temperature, 6.5);
        assert.equal(body.pressure, 1014);
        assert.equal(body.windDirection, 180);
    });

    it("GET /api/weather/latest - publicly returns the latest computed weather (200 OK)", async () => {
        const res = await fetch(`${ctx.baseUrl}/api/weather/latest`);
        assert.equal(res.status, 200);
        const body = (await res.json()) as { temperature: number; humidity: number };
        assert.equal(body.temperature, 6.5);
        assert.equal(body.humidity, 72);
    });
});
