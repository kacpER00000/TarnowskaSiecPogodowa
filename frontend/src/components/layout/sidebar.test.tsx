import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, cleanup } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import QueryProvider from '@/src/providers/query_provider';
import { SessionProvider } from '@/src/providers/session_provider';
import { ApiError, usersApi } from '@/src/api';
import Sidebar from './sidebar';

vi.mock('next/navigation', () => ({
    usePathname: () => '/',
    useRouter: () => ({
        push: vi.fn(),
        refresh: vi.fn(),
        replace: vi.fn(),
    }),
}));

describe('Sidebar component test', () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    afterEach(() => {
        cleanup();
        vi.restoreAllMocks();
    });

    const renderSidebar = () => {
        return render(
            <QueryProvider>
                <SessionProvider>
                    <Sidebar />
                </SessionProvider>
            </QueryProvider>
        );
    };

    it('should show only public links with correct href when unlogged', async () => {
        const user = userEvent.setup();
        vi.spyOn(usersApi, 'getLoggedUserInfo').mockRejectedValueOnce(
            new ApiError(401, 'Unauthorized')
        );

        renderSidebar();

        const triggerButton = screen.getByRole('button');
        await user.click(triggerButton);

        expect(await screen.findByRole('link', { name: 'Aktualna pogoda' })).toHaveAttribute('href', '/');
        expect(screen.getByRole('link', { name: 'Prognoza pogody' })).toHaveAttribute('href', '/forecast');

        expect(screen.queryByRole('link', { name: 'Statystyki pogodowe' })).not.toBeInTheDocument();
        expect(screen.queryByRole('link', { name: 'Lista mesh' })).not.toBeInTheDocument();
        expect(screen.queryByRole('link', { name: 'Lista stacji' })).not.toBeInTheDocument();
        expect(screen.queryByRole('link', { name: 'Mapa stacji' })).not.toBeInTheDocument();
    });

    it('should show all links with correct href when logged', async () => {
        const user = userEvent.setup();
        vi.spyOn(usersApi, 'getLoggedUserInfo').mockResolvedValue({
            userId: '1',
            email: 'test@example.com',
            login: 'test123',
            birthdate: '2004-06-28',
            role: 'user',
        });

        renderSidebar();

        const triggerButton = screen.getByRole('button');
        await user.click(triggerButton);

        expect(await screen.findByRole('link', { name: 'Statystyki pogodowe' })).toHaveAttribute('href', '/statistics');
        expect(screen.getByRole('link', { name: 'Aktualna pogoda' })).toHaveAttribute('href', '/');
        expect(screen.getByRole('link', { name: 'Prognoza pogody' })).toHaveAttribute('href', '/forecast');
        expect(screen.getByRole('link', { name: 'Lista mesh' })).toHaveAttribute('href', '/meshes');
        expect(screen.getByRole('link', { name: 'Lista stacji' })).toHaveAttribute('href', '/stations');
        expect(screen.getByRole('link', { name: 'Mapa stacji' })).toHaveAttribute('href', '/stations/map');
    });
});
