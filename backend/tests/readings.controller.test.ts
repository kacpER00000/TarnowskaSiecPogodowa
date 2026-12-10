import { describe, it, before, after } from "node:test";
import assert from "node:assert/strict";
import { sub } from "date-fns";
import { createTestApp, type TestContext } from "./test_app.js";

const VALID_READING = {
    temperature: 8.5,
    feelTemperature: 6.5,
    pressure: 1015,
    humidity: 70,
    dewPoint: 3.5,
    windCurrentSpeed: 3.2,
    windGustSpeed: 5.5,
    windDirection: 180,
    rainPerHour: 0,
    indexUV: 1,
    pm25: 15,
    pm10: 25,
};

describe("ReadingController (/api/readings)", () => {
    let ctx: TestContext;
    let stationId: string;
    let rawApiKey: string;
    let apiKeyId: string;

    before(async () => {
        ctx = await createTestApp();

        const meshRes = await fetch(`${ctx.baseUrl}/api/meshes`, {
            method: "POST",
            headers: { "Content-Type": "application/json", Cookie: ctx.userCookie },
            body: JSON.stringify({ name: "Mesh Readings", description: "Opis" }),
        });
        const mesh = (await meshRes.json()) as { id: string };

        const stationRes = await fetch(`${ctx.baseUrl}/api/stations`, {
            method: "POST",
            headers: { "Content-Type": "application/json", Cookie: ctx.userCookie },
            body: JSON.stringify({
                name: "Stacja Odczyty",
                lat: 50.01,
                lng: 20.99,
                elevation: 215,
                meshId: mesh.id,
            }),
        });
        const station = (await stationRes.json()) as { id: string };
        stationId = station.id;

        const keyRes = await fetch(`${ctx.baseUrl}/api/api-keys`, {
            method: "POST",
            headers: { Cookie: ctx.userCookie },
        });
        const keyBody = (await keyRes.json()) as { id: string; apiKey: string };
        apiKeyId = keyBody.id;
        rawApiKey = keyBody.apiKey;

        await fetch(`${ctx.baseUrl}/api/api-keys/${apiKeyId}/assign`, {
            method: "PUT",
            headers: { "Content-Type": "application/json", Cookie: ctx.userCookie },
            body: JSON.stringify({ stationId }),
        });
    });

    after(async () => {
        await ctx.close();
    });

    it("POST /api/readings - returns 401 without x-api-key header", async () => {
        const res = await fetch(`${ctx.baseUrl}/api/readings`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(VALID_READING),
        });

        assert.equal(res.status, 401);
    });

    it("POST /api/readings - saves a reading with a valid API key (201 Created)", async () => {
        const res = await fetch(`${ctx.baseUrl}/api/readings`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "x-api-key": rawApiKey,
            },
            body: JSON.stringify(VALID_READING),
        });

        assert.equal(res.status, 201);
        const body = (await res.json()) as { id: string; stationId: string; temperature: number };
        assert.ok(body.id);
        assert.equal(body.stationId, stationId);
        assert.equal(body.temperature, 8.5);
    });

    it("POST /api/readings - rejects unrealistic weather data (400 Bad Request)", async () => {
        const res = await fetch(`${ctx.baseUrl}/api/readings`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "x-api-key": rawApiKey,
            },
            body: JSON.stringify({ ...VALID_READING, temperature: 99, humidity: 150 }),
        });

        assert.equal(res.status, 400);
    });

    it("GET /api/readings/station/:stationId - publicly returns all station readings (200 OK)", async () => {
        const res = await fetch(`${ctx.baseUrl}/api/readings/station/${stationId}`);
        assert.equal(res.status, 200);
        const body = (await res.json()) as { id: string }[];
        assert.equal(body.length, 1);
    });

    it("GET /api/readings/station/:stationId/latest - publicly returns latest readings from given hours (200 OK)", async () => {
        const res = await fetch(`${ctx.baseUrl}/api/readings/station/${stationId}/latest?hours=2`);
        assert.equal(res.status, 200);
        const body = (await res.json()) as { id: string }[];
        assert.equal(body.length, 1);
    });

    it("GET /api/readings/station/:stationId/latest-reading - publicly returns the single most recent reading (200 OK)", async () => {
        const res = await fetch(`${ctx.baseUrl}/api/readings/station/${stationId}/latest-reading`);
        assert.equal(res.status, 200);
        const body = (await res.json()) as { id: string; stationId: string; temperature: number };
        assert.equal(body.stationId, stationId);
        assert.equal(body.temperature, 8.5);
    });

    it("GET /api/readings/station/:stationId/range - returns metric data points within date range and 400 when startDate or metricType is missing", async () => {
        const badRes = await fetch(`${ctx.baseUrl}/api/readings/station/${stationId}/range`);
        assert.equal(badRes.status, 400);

        const startDate = sub(new Date(), { hours: 1 }).toISOString();
        const missingMetricRes = await fetch(
            `${ctx.baseUrl}/api/readings/station/${stationId}/range?startDate=${encodeURIComponent(startDate)}`
        );
        assert.equal(missingMetricRes.status, 400);

        const okRes = await fetch(
            `${ctx.baseUrl}/api/readings/station/${stationId}/range?startDate=${encodeURIComponent(startDate)}&metricType=temperature`
        );
        assert.equal(okRes.status, 200);
        const body = (await okRes.json()) as { createdAt: string; value: number }[];
        assert.equal(body.length, 1);
        assert.equal(body[0]?.value, 8.5);
    });

    it("POST /api/readings - returns 403 for a revoked API key", async () => {
        await fetch(`${ctx.baseUrl}/api/api-keys/${apiKeyId}`, {
            method: "DELETE",
            headers: { Cookie: ctx.userCookie },
        });

        const res = await fetch(`${ctx.baseUrl}/api/readings`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "x-api-key": rawApiKey,
            },
            body: JSON.stringify(VALID_READING),
        });

        assert.equal(res.status, 403);
    });
});
