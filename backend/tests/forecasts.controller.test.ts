import { describe, it, before, after } from "node:test";
import assert from "node:assert/strict";
import { sub } from "date-fns";
import { createTestApp, type TestContext } from "./test_app.js";

describe("ForecastController (/api/forecasts)", () => {
    let ctxWithData: TestContext;
    let ctxEmpty: TestContext;

    before(async () => {
        ctxWithData = await createTestApp({ seedForecast: true });
        ctxEmpty = await createTestApp({ seedForecast: false });
    });

    after(async () => {
        await ctxWithData.close();
        await ctxEmpty.close();
    });

    it("GET /api/forecasts/latest - returns 404 when no forecasts exist", async () => {
        const res = await fetch(`${ctxEmpty.baseUrl}/api/forecasts/latest`);
        assert.equal(res.status, 404);
    });

    it("GET /api/forecasts/latest - publicly returns the latest 6-hour forecast (200 OK)", async () => {
        const res = await fetch(`${ctxWithData.baseUrl}/api/forecasts/latest`);
        assert.equal(res.status, 200);
        const body = (await res.json()) as { id: string; predictions: unknown[] };
        assert.equal(body.id, "5001");
        assert.equal(body.predictions.length, 6);
    });

    it("GET /api/forecasts/range - returns 400 when startDate query param is missing", async () => {
        const res = await fetch(`${ctxWithData.baseUrl}/api/forecasts/range`);
        assert.equal(res.status, 400);
    });

    it("GET /api/forecasts/range - publicly returns forecasts within date range (200 OK)", async () => {
        const startDate = sub(new Date(), { hours: 1 }).toISOString();
        const res = await fetch(
            `${ctxWithData.baseUrl}/api/forecasts/range?startDate=${encodeURIComponent(startDate)}`
        );

        assert.equal(res.status, 200);
        const body = (await res.json()) as { id: string }[];
        assert.equal(body.length, 1);
        assert.equal(body[0]?.id, "5001");
    });
});
