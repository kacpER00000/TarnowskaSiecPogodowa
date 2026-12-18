import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, waitFor, cleanup } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import QueryProvider from '@/src/providers/query_provider';
import { API_BASE_URL, ApiError, authApi, usersApi } from '@/src/api';
import { refresh } from 'next/cache';
import { SessionProvider } from '@/src/providers/session_provider';
import Navbar from './navbar';
import { useRouter } from 'next/router';

const mockPush = vi.fn();

vi.mock("next/navigation", () => ({
    useRouter: () => ({
        push: mockPush,
        refresh: vi.fn(),
        replace: vi.fn()
    })
}))

describe("Navbar component test", () => {
    beforeEach(() => {
        vi.clearAllMocks();
    })

    afterEach(() => {
        cleanup();
        vi.restoreAllMocks();
    })

    const renderNavbar = () => {
        return render(
            <QueryProvider>
                <SessionProvider>
                    <Navbar/>
                </SessionProvider>
            </QueryProvider>
        )
    }

    it("should shows login button when unlogged", () => {
        vi.spyOn(usersApi, 'getLoggedUserInfo').mockRejectedValueOnce(
            new ApiError(401, 'Unauthorized')
        );
        renderNavbar();
        const loginButton = screen.getByTestId("login-link");
        expect(loginButton).toHaveAttribute('href', '/login');
        expect(screen.queryByTestId("expander")).not.toBeInTheDocument();
        expect(screen.queryByTestId("admin-panel")).not.toBeInTheDocument();
    });

    it("should shows only expander when logged", async () => {
        const user = userEvent.setup();
        vi.spyOn(usersApi, 'getLoggedUserInfo').mockResolvedValue({
            userId: "1",
            email: "test@example.com",
            login: "test123",
            birthdate: '2004-06-28',
            role: 'user'
        });
        
        renderNavbar();

        const expander = await screen.findByTestId("expander");

        expect(expander).toBeInTheDocument();
        expect(screen.queryByTestId("expanded")).not.toBeInTheDocument();

        expect(screen.queryByTestId("login-link")).not.toBeInTheDocument();
        expect(screen.queryByTestId("admin-panel")).not.toBeInTheDocument();
        
        await user.click(expander);

        expect(screen.queryByTestId("expanded")).toBeInTheDocument();
        expect(screen.getByTestId("account-settings")).toHaveAttribute('href', '/account');
    });

    it("should logout user", async () => {
        const user = userEvent.setup();
        vi.spyOn(usersApi, 'getLoggedUserInfo').mockResolvedValue({
            userId: "1",
            email: "test@example.com",
            login: "test123",
            birthdate: '2004-06-28',
            role: 'user'
        });

        const logoutSpy = vi.spyOn(authApi, 'logoutUser').mockResolvedValue({
            message: "Wylogowano pomyślnie"
        });
        
        renderNavbar();

        const expander = await screen.findByTestId("expander");

        expect(expander).toBeInTheDocument();
        await user.click(expander);
        const logoutButton = screen.getByTestId("logout");
        expect(logoutButton).toBeInTheDocument();

        await user.click(logoutButton);

        expect(logoutSpy).toHaveBeenCalledOnce();
        expect(await screen.findByTestId("login-link")).toBeInTheDocument();
        expect(screen.queryByTestId("expander")).not.toBeInTheDocument();
        expect(mockPush).toHaveBeenCalledWith("/");
    })


    it("should shows admin panel and expander when admin logged", async () => {
        const user = userEvent.setup();
        vi.spyOn(usersApi, 'getLoggedUserInfo').mockResolvedValue({
            userId: "1",
            email: "test@example.com",
            login: "test123",
            birthdate: '2004-06-28',
            role: 'admin'
        });
        
        renderNavbar();

        expect(await screen.findByTestId("expander")).toBeInTheDocument();

        expect(screen.queryByTestId("login-link")).not.toBeInTheDocument();
        expect(screen.queryByTestId("admin-panel")).toHaveAttribute('href', '/admin');
    });

})