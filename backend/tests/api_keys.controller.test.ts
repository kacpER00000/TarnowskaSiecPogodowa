import { describe, it, before, after } from "node:test";
import assert from "node:assert/strict";
import { createTestApp, type TestContext } from "./test_app.js";

describe("ApiKeyController (/api/api-keys)", () => {
    let ctx: TestContext;
    let stationId: string;
    let apiKeyId: string;

    before(async () => {
        ctx = await createTestApp();
        const meshRes = await fetch(`${ctx.baseUrl}/api/meshes`, {
            method: "POST",
            headers: { "Content-Type": "application/json", Cookie: ctx.userCookie },
            body: JSON.stringify({ name: "Mesh API", description: "Opis" }),
        });
        const mesh = (await meshRes.json()) as { id: string };

        const stationRes = await fetch(`${ctx.baseUrl}/api/stations`, {
            method: "POST",
            headers: { "Content-Type": "application/json", Cookie: ctx.userCookie },
            body: JSON.stringify({
                name: "Stacja API",
                lat: 50.01,
                lng: 20.99,
                elevation: 210,
                meshId: mesh.id,
            }),
        });
        const station = (await stationRes.json()) as { id: string };
        stationId = station.id;
    });

    after(async () => {
        await ctx.close();
    });

    it("POST /api/api-keys - authenticated user generates an API key (201 Created with raw apiKey)", async () => {
        const res = await fetch(`${ctx.baseUrl}/api/api-keys`, {
            method: "POST",
            headers: { Cookie: ctx.userCookie },
        });

        assert.equal(res.status, 201);
        const body = (await res.json()) as { id: string; apiKey?: string; stationId: string | null };
        assert.ok(body.id);
        assert.ok(body.apiKey);
        assert.equal(body.stationId, null);
        apiKeyId = body.id;
    });

    it("GET /api/api-keys - regular user receives 403 Forbidden", async () => {
        const res = await fetch(`${ctx.baseUrl}/api/api-keys`, {
            headers: { Cookie: ctx.userCookie },
        });

        assert.equal(res.status, 403);
    });

    it("GET /api/api-keys - admin can fetch paginated list of all API keys (200 OK)", async () => {
        const res = await fetch(`${ctx.baseUrl}/api/api-keys?page=1`, {
            headers: { Cookie: ctx.adminCookie },
        });

        assert.equal(res.status, 200);
        const body = (await res.json()) as {
            apiKeys: { id: string }[];
            page: number;
            pageCount: number;
            last: boolean;
        };
        assert.equal(body.page, 1);
        assert.ok(Array.isArray(body.apiKeys));
        assert.ok(body.apiKeys.some((k) => k.id === apiKeyId));
        assert.equal(body.last, true);
    });

    it("GET /api/api-keys - returns 400 on invalid page parameter", async () => {
        const res = await fetch(`${ctx.baseUrl}/api/api-keys?page=0`, {
            headers: { Cookie: ctx.adminCookie },
        });

        assert.equal(res.status, 400);
    });

    it("GET /api/api-keys/:id - owner can fetch their own key (200 OK), another user receives 403", async () => {
        const ownRes = await fetch(`${ctx.baseUrl}/api/api-keys/${apiKeyId}`, {
            headers: { Cookie: ctx.userCookie },
        });
        assert.equal(ownRes.status, 200);

        const otherRes = await fetch(`${ctx.baseUrl}/api/api-keys/${apiKeyId}`, {
            headers: { Cookie: ctx.otherUserCookie },
        });
        assert.equal(otherRes.status, 403);
    });

    it("GET /api/api-keys/my - regular user can fetch paginated list of their own API keys (200 OK)", async () => {
        const res = await fetch(`${ctx.baseUrl}/api/api-keys/my?page=1`, {
            headers: { Cookie: ctx.userCookie },
        });

        assert.equal(res.status, 200);
        const body = (await res.json()) as {
            apiKeys: { id: string; userId: string }[];
            page: number;
            pageCount: number;
            last: boolean;
        };
        assert.equal(body.page, 1);
        assert.ok(Array.isArray(body.apiKeys));
        assert.ok(body.apiKeys.some((k) => k.id === apiKeyId && k.userId === ctx.regularUser.id));
        assert.equal(body.last, true);
    });

    it("GET /api/api-keys/my - returns 400 on invalid page parameter", async () => {
        const res = await fetch(`${ctx.baseUrl}/api/api-keys/my?page=-1`, {
            headers: { Cookie: ctx.userCookie },
        });

        assert.equal(res.status, 400);
    });

    it("PUT /api/api-keys/:id/assign - even admin cannot assign someone else's key to another user's station (403 Forbidden)", async () => {
        const res = await fetch(`${ctx.baseUrl}/api/api-keys/${apiKeyId}/assign`, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json",
                Cookie: ctx.adminCookie,
            },
            body: JSON.stringify({ stationId }),
        });

        assert.equal(res.status, 403);
    });

    it("PUT /api/api-keys/:id/assign - owner assigns key to their own station and activates it (200 OK)", async () => {
        const res = await fetch(`${ctx.baseUrl}/api/api-keys/${apiKeyId}/assign`, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json",
                Cookie: ctx.userCookie,
            },
            body: JSON.stringify({ stationId }),
        });

        assert.equal(res.status, 200);
        const body = (await res.json()) as { stationId: string };
        assert.equal(body.stationId, stationId);
    });

    it("DELETE /api/api-keys/:id - admin can revoke any user's API key (204 No Content)", async () => {
        const res = await fetch(`${ctx.baseUrl}/api/api-keys/${apiKeyId}`, {
            method: "DELETE",
            headers: { Cookie: ctx.adminCookie },
        });

        assert.equal(res.status, 204);

        const checkKey = await fetch(`${ctx.baseUrl}/api/api-keys/${apiKeyId}`, {
            headers: { Cookie: ctx.adminCookie },
        });
        const keyBody = (await checkKey.json()) as { revokedAt: string | null; stationId: string | null };
        assert.ok(keyBody.revokedAt !== null);
        assert.equal(keyBody.stationId, null);
    });
});
