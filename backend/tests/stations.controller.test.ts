import { describe, it, before, after } from "node:test";
import assert from "node:assert/strict";
import { createTestApp, type TestContext } from "./test_app.js";

describe("StationController (/api/stations)", () => {
    let ctx: TestContext;
    let meshId: string;
    let stationId: string;

    before(async () => {
        ctx = await createTestApp();
        const meshRes = await fetch(`${ctx.baseUrl}/api/meshes`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                Cookie: ctx.userCookie,
            },
            body: JSON.stringify({ name: "Mesh Testowy", description: "Opis" }),
        });
        const mesh = (await meshRes.json()) as { id: string };
        meshId = mesh.id;
    });

    after(async () => {
        await ctx.close();
    });

    it("GET /api/stations - returns 401 without authentication", async () => {
        const res = await fetch(`${ctx.baseUrl}/api/stations`);
        assert.equal(res.status, 401);
    });

    it("POST /api/stations - authenticated user creates a new station (201 Created)", async () => {
        const res = await fetch(`${ctx.baseUrl}/api/stations`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                Cookie: ctx.userCookie,
            },
            body: JSON.stringify({
                name: "Tarnów Rynek",
                lat: 50.0121,
                lng: 20.9886,
                elevation: 225,
                meshId,
            }),
        });

        assert.equal(res.status, 201);
        const body = (await res.json()) as {
            id: string;
            name: string;
            active: boolean;
            owner: { userId: string; login: string } | null;
            mesh: { id: string; name: string } | null;
        };
        assert.ok(body.id);
        assert.equal(body.name, "Tarnów Rynek");
        assert.equal(body.active, false);
        assert.equal(body.owner?.userId, ctx.regularUser.id);
        assert.equal(body.owner?.login, ctx.regularUser.login);
        assert.equal(body.mesh?.id, meshId);
        assert.equal(body.mesh?.name, "Mesh Testowy");
        stationId = body.id;
    });

    it("GET /api/stations - any authenticated user can list stations and filter by meshId (200 OK)", async () => {
        const res = await fetch(`${ctx.baseUrl}/api/stations?meshId=${meshId}`, {
            headers: { Cookie: ctx.otherUserCookie },
        });

        assert.equal(res.status, 200);
        const body = (await res.json()) as { id: string }[];
        assert.equal(body.length, 1);
        assert.equal(body[0]?.id, stationId);
    });

    it("GET /api/stations?search=... - filters stations by search query (200 OK)", async () => {
        const res = await fetch(`${ctx.baseUrl}/api/stations?search=${encodeURIComponent("Rynek")}`, {
            headers: { Cookie: ctx.otherUserCookie },
        });

        assert.equal(res.status, 200);
        const body = (await res.json()) as { id: string }[];
        assert.equal(body.length, 1);
        assert.equal(body[0]?.id, stationId);
    });

    it("GET /api/stations?page=1 - returns paginated list of stations (200 OK)", async () => {
        const res = await fetch(
            `${ctx.baseUrl}/api/stations?page=1&ownerId=${encodeURIComponent(ctx.regularUser.id)}`,
            {
                headers: { Cookie: ctx.userCookie },
            }
        );

        assert.equal(res.status, 200);
        const body = (await res.json()) as {
            stations: { id: string }[];
            page: number;
            pageCount: number;
            last: boolean;
        };
        assert.equal(body.page, 1);
        assert.equal(body.pageCount, 1);
        assert.equal(body.last, true);
        assert.equal(body.stations.length, 1);
        assert.equal(body.stations[0]?.id, stationId);
    });

    it("GET /api/stations?page=0 - returns 400 on invalid page parameter", async () => {
        const res = await fetch(`${ctx.baseUrl}/api/stations?page=0`, {
            headers: { Cookie: ctx.userCookie },
        });

        assert.equal(res.status, 400);
    });

    it("GET /api/stations/:id - any authenticated user can fetch station details (200 OK)", async () => {
        const res = await fetch(`${ctx.baseUrl}/api/stations/${stationId}`, {
            headers: { Cookie: ctx.otherUserCookie },
        });

        assert.equal(res.status, 200);
        const body = (await res.json()) as { id: string; name: string };
        assert.equal(body.id, stationId);
    });

    it("PUT /api/stations/:id - another user cannot edit someone else's station (403 Forbidden)", async () => {
        const res = await fetch(`${ctx.baseUrl}/api/stations/${stationId}`, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json",
                Cookie: ctx.otherUserCookie,
            },
            body: JSON.stringify({ name: "Cudza stacja" }),
        });

        assert.equal(res.status, 403);
    });

    it("PUT /api/stations/:id - owner can update their own station (200 OK)", async () => {
        const res = await fetch(`${ctx.baseUrl}/api/stations/${stationId}`, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json",
                Cookie: ctx.userCookie,
            },
            body: JSON.stringify({ name: "Tarnów Rynek Północ", elevation: 230 }),
        });

        assert.equal(res.status, 200);
        const body = (await res.json()) as { name: string; elevation: number };
        assert.equal(body.name, "Tarnów Rynek Północ");
        assert.equal(body.elevation, 230);
    });

    it("DELETE /api/stations/:id - admin performs soft delete on station (204 No Content, station remains with active: false)", async () => {
        const res = await fetch(`${ctx.baseUrl}/api/stations/${stationId}`, {
            method: "DELETE",
            headers: { Cookie: ctx.adminCookie },
        });

        assert.equal(res.status, 204);

        const checkRes = await fetch(`${ctx.baseUrl}/api/stations/${stationId}`, {
            headers: { Cookie: ctx.adminCookie },
        });
        assert.equal(checkRes.status, 200);
        const station = (await checkRes.json()) as { active: boolean };
        assert.equal(station.active, false);
    });
});
