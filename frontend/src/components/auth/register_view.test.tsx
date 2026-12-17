import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, waitFor, cleanup } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import RegisterView from './register_view';
import QueryProvider from '@/src/providers/query_provider';
import { API_BASE_URL } from '@/src/api';

const mockPush = vi.fn();

vi.mock('next/navigation', () => ({
    useRouter: () => ({
        push: mockPush,
        replace: vi.fn(),
        refresh: vi.fn(),
    }),
}));

describe('Register view test', () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    afterEach(() => {
        cleanup();
        vi.restoreAllMocks();
    });

    const renderRegisterView = () => {
        return render(
            <QueryProvider>
                <RegisterView />
            </QueryProvider>
        );
    };

    it('should show error message when registration fails', async () => {
        vi.spyOn(globalThis, 'fetch').mockResolvedValue(
            new Response(JSON.stringify({ error: 'Użytkownik o podanym loginie już istnieje' }), {
                status: 409,
                headers: { 'Content-Type': 'application/json' },
            })
        );

        const user = userEvent.setup();
        renderRegisterView();

        await user.type(screen.getByLabelText(/e-mail/i), 'test@example.com');
        await user.type(screen.getByLabelText(/login/i), 'existinguser');
        await user.type(screen.getByLabelText(/hasło/i), 'Password123!');
        await user.type(screen.getByLabelText(/data urodzenia/i), '2000-01-15');
        await user.click(screen.getByRole('button', { name: /zarejestruj się/i }));

        const alert = await screen.findByRole('alert');
        expect(alert).toBeInTheDocument();
        expect(alert).toHaveTextContent('Użytkownik o podanym loginie już istnieje');
    });

    it('should show validation error details when API returns details', async () => {
        vi.spyOn(globalThis, 'fetch').mockResolvedValue(
            new Response(
                JSON.stringify({
                    error: 'Validation failed',
                    details: [
                        { path: 'email', message: 'Nieprawidłowy adres e-mail' },
                        { path: 'password', message: 'Hasło jest za krótkie' },
                    ],
                }),
                {
                    status: 400,
                    headers: { 'Content-Type': 'application/json' },
                }
            )
        );

        const user = userEvent.setup();
        renderRegisterView();

        await user.type(screen.getByLabelText(/e-mail/i), 'test@example.com');
        await user.type(screen.getByLabelText(/login/i), 'testuser');
        await user.type(screen.getByLabelText(/hasło/i), '123');
        await user.type(screen.getByLabelText(/data urodzenia/i), '2000-01-15');
        await user.click(screen.getByRole('button', { name: /zarejestruj się/i }));

        const alert = await screen.findByRole('alert');
        expect(alert).toBeInTheDocument();
        expect(alert).toHaveTextContent('Nieprawidłowy adres e-mail');
        expect(alert).toHaveTextContent('Hasło jest za krótkie');
    });

    it('should have link to login page', () => {
        renderRegisterView();
        const loginLink = screen.getByRole('link', { name: /zaloguj się/i });
        expect(loginLink).toHaveAttribute('href', '/login');
    });

    it('should register successfully and navigate to login', async () => {
        const fetchSpy = vi.spyOn(globalThis, 'fetch').mockResolvedValue(
            new Response(
                JSON.stringify({
                    id: 1,
                    email: 'test@example.com',
                    login: 'testuser',
                }),
                {
                    status: 201,
                    headers: { 'Content-Type': 'application/json' },
                }
            )
        );

        const user = userEvent.setup();
        renderRegisterView();

        await user.type(screen.getByLabelText(/e-mail/i), 'test@example.com');
        await user.type(screen.getByLabelText(/login/i), 'testuser');
        await user.type(screen.getByLabelText(/hasło/i), 'Password123!');
        await user.type(screen.getByLabelText(/data urodzenia/i), '2000-01-15');
        await user.click(screen.getByRole('button', { name: /zarejestruj się/i }));

        await waitFor(() => {
            expect(fetchSpy).toHaveBeenCalledWith(
                `${API_BASE_URL}/api/auth`,
                expect.objectContaining({
                    method: 'POST',
                    body: JSON.stringify({
                        email: 'test@example.com',
                        login: 'testuser',
                        password: 'Password123!',
                        birthdate: '2000-01-15',
                    }),
                })
            );
        });

        const requestInit = fetchSpy.mock.calls[0]?.[1];
        expect(new Headers(requestInit?.headers).get('Content-Type')).toBe('application/json');

        await waitFor(() => {
            expect(mockPush).toHaveBeenCalledOnce();
            expect(mockPush).toHaveBeenCalledWith('/login');
        });
    });
});
