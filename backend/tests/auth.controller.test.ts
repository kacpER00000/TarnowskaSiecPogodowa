import { describe, it, before, after } from "node:test";
import assert from "node:assert/strict";
import { createTestApp, type TestContext } from "./test_app.js";

describe("AuthController (/api/auth)", () => {
    let ctx: TestContext;

    before(async () => {
        ctx = await createTestApp();
    });

    after(async () => {
        await ctx.close();
    });

    it("POST /api/auth - registers a new user (201 Created)", async () => {
        const res = await fetch(`${ctx.baseUrl}/api/auth`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                email: "nowy@test.pl",
                login: "nowy_user",
                password: "Password123!",
                birthdate: "2001-03-10",
            }),
        });

        assert.equal(res.status, 201);
        const body = (await res.json()) as { userId: string; email: string; login: string };
        assert.ok(body.userId);
        assert.equal(body.email, "nowy@test.pl");
        assert.equal(body.login, "nowy_user");
    });

    it("POST /api/auth - returns 400 on invalid Zod validation data", async () => {
        const res = await fetch(`${ctx.baseUrl}/api/auth`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                email: "zly-email",
                login: "abc",
                password: "123",
                birthdate: "2001-03-10",
            }),
        });

        assert.equal(res.status, 400);
        const body = (await res.json()) as { error: string };
        assert.equal(body.error, "Błąd walidacji");
    });

    it("POST /api/auth - returns 409 on duplicate email address", async () => {
        const res = await fetch(`${ctx.baseUrl}/api/auth`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                email: "user@test.pl",
                login: "unikalny_login",
                password: "Password123!",
                birthdate: "2001-03-10",
            }),
        });

        assert.equal(res.status, 409);
    });

    it("POST /api/auth/login - logs in user and sets HttpOnly access_token cookie (200 OK)", async () => {
        const res = await fetch(`${ctx.baseUrl}/api/auth/login`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                login: "regular_user",
                password: "User123!",
            }),
        });

        assert.equal(res.status, 200);
        const setCookie = res.headers.get("set-cookie");
        assert.ok(setCookie && setCookie.includes("access_token="));
        assert.ok(setCookie.includes("HttpOnly"));
    });

    it("POST /api/auth/login - returns 401 on wrong password", async () => {
        const res = await fetch(`${ctx.baseUrl}/api/auth/login`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                login: "regular_user",
                password: "WrongPassword!",
            }),
        });

        assert.equal(res.status, 401);
    });

    it("POST /api/auth/login - returns 401 for non-existent user", async () => {
        const res = await fetch(`${ctx.baseUrl}/api/auth/login`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                login: "nonexistent_user",
                password: "AnyPassword123!",
            }),
        });

        assert.equal(res.status, 401);
    });

    it("DELETE /api/auth/logout - logs out authenticated user (200 OK)", async () => {
        const res = await fetch(`${ctx.baseUrl}/api/auth/logout`, {
            method: "DELETE",
            headers: { Cookie: ctx.userCookie },
        });

        assert.equal(res.status, 200);
        const body = (await res.json()) as { message: string };
        assert.equal(body.message, "Successfully logout.");
    });

    it("DELETE /api/auth/logout - returns 401 without token", async () => {
        const res = await fetch(`${ctx.baseUrl}/api/auth/logout`, {
            method: "DELETE",
        });

        assert.equal(res.status, 401);
    });
});
