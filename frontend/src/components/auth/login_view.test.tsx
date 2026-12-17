import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, waitFor, cleanup } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import LoginView from './login_view';
import QueryProvider from '@/src/providers/query_provider';
import { API_BASE_URL } from '@/src/api';

const mockPush = vi.fn();
const mockRefresh = vi.fn();

vi.mock('next/navigation', () => ({
    useRouter: () => ({
        push: mockPush,
        replace: vi.fn(),
        refresh: mockRefresh,
    }),
}));

describe('Login view test', () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    afterEach(() => {
        cleanup();
        vi.restoreAllMocks();
    });

    const renderLoginView = () => {
        return render(
            <QueryProvider>
                <LoginView />
            </QueryProvider>
        );
    };

    it('should show error message when login or password are invalid', async () => {
        vi.spyOn(globalThis, 'fetch').mockResolvedValue(
            new Response(JSON.stringify({ error: 'Nieprawidłowy login lub hasło' }), {
                status: 401,
                headers: { 'Content-Type': 'application/json' },
            })
        );

        const user = userEvent.setup();
        renderLoginView();

        const loginInput = screen.getByLabelText(/login/i);
        const passwordInput = screen.getByLabelText(/hasło/i);
        const loginButton = screen.getByRole('button', { name: /zaloguj się/i });

        await user.type(loginInput, 'wrong@example.com');
        await user.type(passwordInput, 'wrongpass');
        await user.click(loginButton);

        const alert = await screen.findByRole('alert');
        expect(alert).toBeInTheDocument();
        expect(alert).toHaveTextContent('Nieprawidłowy login lub hasło');
    });

    it('should navigate to register', () => {
        renderLoginView();
        const registerLink = screen.getByTestId('register-link');
        expect(registerLink).toHaveAttribute('href', '/register');
    });

    it('should login successfully and navigate to home', async () => {
        const fetchSpy = vi.spyOn(globalThis, 'fetch').mockResolvedValue(
            new Response(JSON.stringify({ message: 'Zalogowano pomyślnie' }), {
                status: 200,
                headers: { 'Content-Type': 'application/json' },
            })
        );

        const user = userEvent.setup();
        renderLoginView();

        const loginInput = screen.getByLabelText(/login/i);
        const passwordInput = screen.getByLabelText(/hasło/i);
        const loginButton = screen.getByRole('button', { name: /zaloguj się/i });

        await user.type(loginInput, 'test@example.com');
        await user.type(passwordInput, 'password');
        await user.click(loginButton);

        await waitFor(() => {
            expect(fetchSpy).toHaveBeenCalledWith(
                `${API_BASE_URL}/api/auth/login`,
                expect.objectContaining({
                    method: 'POST',
                    body: JSON.stringify({ login: 'test@example.com', password: 'password' }),
                })
            );
        });

        const requestInit = fetchSpy.mock.calls[0]?.[1];
        expect(new Headers(requestInit?.headers).get('Content-Type')).toBe('application/json');

        await waitFor(() => {
            expect(mockPush).toHaveBeenCalledOnce();
            expect(mockPush).toHaveBeenCalledWith('/');
            expect(mockRefresh).toHaveBeenCalledOnce();
        });
    });
});
