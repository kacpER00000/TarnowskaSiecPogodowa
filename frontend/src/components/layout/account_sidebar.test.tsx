import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, cleanup } from '@testing-library/react';
import AccountSidebar from './account_sidebar';

vi.mock('next/navigation', () => ({
    usePathname: () => '/account',
}));

describe('AccountSidebar component test', () => {
    afterEach(() => {
        cleanup();
    });

    it('should render all navigation links with correct href', () => {
        render(<AccountSidebar />);

        expect(screen.getByRole('link', { name: 'Zarządzanie kontem' })).toHaveAttribute('href', '/account');
        expect(screen.getByRole('link', { name: 'Zarządzanie mesh' })).toHaveAttribute('href', '/account/mesh');
        expect(screen.getByRole('link', { name: 'Zarządzanie stacjami' })).toHaveAttribute('href', '/account/stations');
        expect(screen.getByRole('link', { name: 'Zarządzanie kluczami API' })).toHaveAttribute('href', '/account/api-keys');
    });
});
