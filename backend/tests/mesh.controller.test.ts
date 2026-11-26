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
        const body = (await res.json()) as { id: string; name: string; ownerId: string };
        assert.ok(body.id);
        assert.equal(body.name, "Tarnów Centrum");
        assert.equal(body.ownerId, ctx.regularUser.id);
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
