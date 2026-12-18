import { describe, it, before, after } from "node:test";
import assert from "node:assert/strict";
import { createTestApp, type TestContext } from "./test_app.js";

describe("UserController (/api/users)", () => {
    let ctx: TestContext;

    before(async () => {
        ctx = await createTestApp();
    });

    after(async () => {
        await ctx.close();
    });

    it("GET /api/users - returns 401 without authentication", async () => {
        const res = await fetch(`${ctx.baseUrl}/api/users`);
        assert.equal(res.status, 401);
    });

    it("GET /api/users - returns 403 for regular user", async () => {
        const res = await fetch(`${ctx.baseUrl}/api/users?page=1`, {
            headers: { Cookie: ctx.userCookie },
        });
        assert.equal(res.status, 403);
    });

    it("GET /api/users - returns paginated list of users (200 OK)", async () => {
        const res = await fetch(`${ctx.baseUrl}/api/users?page=1`, {
            headers: { Cookie: ctx.adminCookie },
        });

        assert.equal(res.status, 200);
        const body = (await res.json()) as { users: unknown[]; page: number };
        assert.equal(body.page, 1);
        assert.ok(Array.isArray(body.users));
        assert.ok(body.users.length >= 2);
    });

    it("GET /api/users?search=... - filters users by login or email (200 OK)", async () => {
        const res = await fetch(`${ctx.baseUrl}/api/users?page=1&search=other_user`, {
            headers: { Cookie: ctx.adminCookie },
        });

        assert.equal(res.status, 200);
        const body = (await res.json()) as { users: { login: string }[] };
        assert.equal(body.users.length, 1);
        assert.equal(body.users[0]?.login, "other_user");
    });

    it("GET /api/users/me - returns logged-in user's profile with role (200 OK)", async () => {
        const res = await fetch(`${ctx.baseUrl}/api/users/me`, {
            headers: { Cookie: ctx.userCookie },
        });

        assert.equal(res.status, 200);
        const body = (await res.json()) as { userId: string; role: string };
        assert.equal(body.userId, ctx.regularUser.id);
        assert.equal(body.role, "user");
    });

    it("GET /api/users/:id - user can fetch their own profile (200 OK)", async () => {
        const res = await fetch(`${ctx.baseUrl}/api/users/${ctx.regularUser.id}`, {
            headers: { Cookie: ctx.userCookie },
        });

        assert.equal(res.status, 200);
        const body = (await res.json()) as { userId: string; login: string };
        assert.equal(body.userId, ctx.regularUser.id);
        assert.equal(body.login, ctx.regularUser.login);
    });

    it("GET /api/users/:id - user cannot fetch another user's profile (403 Forbidden)", async () => {
        const res = await fetch(`${ctx.baseUrl}/api/users/${ctx.otherUser.id}`, {
            headers: { Cookie: ctx.userCookie },
        });

        assert.equal(res.status, 403);
    });

    it("GET /api/users/:id - admin can fetch any user's profile (200 OK)", async () => {
        const res = await fetch(`${ctx.baseUrl}/api/users/${ctx.otherUser.id}`, {
            headers: { Cookie: ctx.adminCookie },
        });

        assert.equal(res.status, 200);
        const body = (await res.json()) as { userId: string };
        assert.equal(body.userId, ctx.otherUser.id);
    });

    it("PUT /api/users/:id - user can update their own data (200 OK)", async () => {
        const res = await fetch(`${ctx.baseUrl}/api/users/${ctx.regularUser.id}`, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json",
                Cookie: ctx.userCookie,
            },
            body: JSON.stringify({
                login: "regular_user_updated",
            }),
        });

        assert.equal(res.status, 200);
        const body = (await res.json()) as { login: string };
        assert.equal(body.login, "regular_user_updated");
    });

    it("PUT /api/users/:id/status - admin can deactivate a user (200 OK)", async () => {
        const res = await fetch(`${ctx.baseUrl}/api/users/${ctx.otherUser.id}/status`, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json",
                Cookie: ctx.adminCookie,
            },
            body: JSON.stringify({ active: false }),
        });

        assert.equal(res.status, 200);
        const body = (await res.json()) as { active: boolean };
        assert.equal(body.active, false);
    });

    it("DELETE /api/users/:id - admin can permanently delete a user (204 No Content)", async () => {
        const res = await fetch(`${ctx.baseUrl}/api/users/${ctx.otherUser.id}`, {
            method: "DELETE",
            headers: { Cookie: ctx.adminCookie },
        });

        assert.equal(res.status, 204);

        const checkRes = await fetch(`${ctx.baseUrl}/api/users/${ctx.otherUser.id}`, {
            headers: { Cookie: ctx.adminCookie },
        });
        assert.equal(checkRes.status, 404);
    });
});
