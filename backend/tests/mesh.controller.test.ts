import { describe, it, before, after } from "node:test";
import assert from "node:assert/strict";
import { createTestApp, type TestContext } from "./test_app.js";

describe("MeshController (/api/meshes)", () => {
    let ctx: TestContext;
    let createdMeshId: string;

    before(async () => {
        ctx = await createTestApp();
    });

    after(async () => {
        await ctx.close();
    });

    it("GET /api/meshes - returns 401 without authentication", async () => {
        const res = await fetch(`${ctx.baseUrl}/api/meshes`);
        assert.equal(res.status, 401);
    });

    it("POST /api/meshes - authenticated user creates a new mesh (201 Created)", async () => {
        const res = await fetch(`${ctx.baseUrl}/api/meshes`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                Cookie: ctx.userCookie,
            },
            body: JSON.stringify({
                name: "Tarnów Centrum",
                description: "Sieć pomiarowa w centrum miasta",
            }),
        });

        assert.equal(res.status, 201);
        const body = (await res.json()) as {
            id: string;
            name: string;
            owner: { userId: string; login: string } | null;
        };
        assert.ok(body.id);
        assert.equal(body.name, "Tarnów Centrum");
        assert.equal(body.owner?.userId, ctx.regularUser.id);
        createdMeshId = body.id;
    });

    it("GET /api/meshes - any authenticated user can list meshes (200 OK)", async () => {
        const res = await fetch(`${ctx.baseUrl}/api/meshes`, {
            headers: { Cookie: ctx.otherUserCookie },
        });

        assert.equal(res.status, 200);
        const body = (await res.json()) as { id: string }[];
        assert.ok(body.some((m) => m.id === createdMeshId));
    });

    it("GET /api/meshes/:id - any authenticated user can fetch mesh by ID (200 OK)", async () => {
        const res = await fetch(`${ctx.baseUrl}/api/meshes/${createdMeshId}`, {
            headers: { Cookie: ctx.otherUserCookie },
        });

        assert.equal(res.status, 200);
        const body = (await res.json()) as { id: string; name: string };
        assert.equal(body.id, createdMeshId);
    });

    it("PUT /api/meshes/:id - another user cannot edit someone else's mesh (403 Forbidden)", async () => {
        const res = await fetch(`${ctx.baseUrl}/api/meshes/${createdMeshId}`, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json",
                Cookie: ctx.otherUserCookie,
            },
            body: JSON.stringify({
                name: "Hacked Mesh",
                description: "Brak uprawnień",
            }),
        });

        assert.equal(res.status, 403);
    });

    it("PUT /api/meshes/:id - owner can update their own mesh (200 OK)", async () => {
        const res = await fetch(`${ctx.baseUrl}/api/meshes/${createdMeshId}`, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json",
                Cookie: ctx.userCookie,
            },
            body: JSON.stringify({
                name: "Tarnów Śródmieście",
                description: "Zaktualizowany opis",
            }),
        });

        assert.equal(res.status, 200);
        const body = (await res.json()) as { name: string };
        assert.equal(body.name, "Tarnów Śródmieście");
    });

    it("GET /api/meshes?search=... - filters meshes by search query (200 OK)", async () => {
        const res = await fetch(`${ctx.baseUrl}/api/meshes?search=${encodeURIComponent("Śródmieście")}`, {
            headers: { Cookie: ctx.otherUserCookie },
        });

        assert.equal(res.status, 200);
        const body = (await res.json()) as { id: string; name: string }[];
        assert.equal(body.length, 1);
        assert.equal(body[0]?.id, createdMeshId);
    });

    it("GET /api/meshes?page=1&ownerId=... - returns paginated meshes filtered by ownerId (200 OK)", async () => {
        const res = await fetch(
            `${ctx.baseUrl}/api/meshes?page=1&ownerId=${encodeURIComponent(ctx.regularUser.id)}`,
            {
                headers: { Cookie: ctx.userCookie },
            }
        );

        assert.equal(res.status, 200);
        const body = (await res.json()) as {
            meshes: { id: string }[];
            page: number;
            pageCount: number;
            last: boolean;
        };
        assert.equal(body.page, 1);
        assert.equal(body.pageCount, 1);
        assert.equal(body.last, true);
        assert.ok(body.meshes.some((m) => m.id === createdMeshId));

        const otherRes = await fetch(
            `${ctx.baseUrl}/api/meshes?page=1&ownerId=${encodeURIComponent(ctx.otherUser.id)}`,
            {
                headers: { Cookie: ctx.otherUserCookie },
            }
        );
        assert.equal(otherRes.status, 200);
        const otherBody = (await otherRes.json()) as {
            meshes: { id: string }[];
            page: number;
            pageCount: number;
            last: boolean;
        };
        assert.equal(otherBody.meshes.length, 0);
        assert.equal(otherBody.last, true);
    });

    it("GET /api/meshes?page=0 - returns 400 on invalid page parameter", async () => {
        const res = await fetch(`${ctx.baseUrl}/api/meshes?page=0`, {
            headers: { Cookie: ctx.userCookie },
        });

        assert.equal(res.status, 400);
    });

    it("DELETE /api/meshes/:id/stations - owner can detach selected stations from mesh (204 No Content)", async () => {
        const stationRes = await fetch(`${ctx.baseUrl}/api/stations`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                Cookie: ctx.userCookie,
            },
            body: JSON.stringify({
                name: "Stacja Do Wypięcia",
                lat: 50.01,
                lng: 20.99,
                elevation: 210,
                meshId: createdMeshId,
            }),
        });
        const station = (await stationRes.json()) as { id: string };

        const detachRes = await fetch(
            `${ctx.baseUrl}/api/meshes/${createdMeshId}/stations?stationIds=${encodeURIComponent(station.id)}`,
            {
                method: "DELETE",
                headers: { Cookie: ctx.userCookie },
            }
        );
        assert.equal(detachRes.status, 204);

        const checkRes = await fetch(`${ctx.baseUrl}/api/stations/${station.id}`, {
            headers: { Cookie: ctx.userCookie },
        });
        const updatedStation = (await checkRes.json()) as { mesh: unknown; active: boolean };
        assert.equal(updatedStation.mesh, null);
        assert.equal(updatedStation.active, false);
    });

    it("DELETE /api/meshes/:id - admin can delete any mesh (204 No Content)", async () => {
        const res = await fetch(`${ctx.baseUrl}/api/meshes/${createdMeshId}`, {
            method: "DELETE",
            headers: { Cookie: ctx.adminCookie },
        });

        assert.equal(res.status, 204);

        const checkRes = await fetch(`${ctx.baseUrl}/api/meshes/${createdMeshId}`, {
            headers: { Cookie: ctx.adminCookie },
        });
        assert.equal(checkRes.status, 404);
    });
});
