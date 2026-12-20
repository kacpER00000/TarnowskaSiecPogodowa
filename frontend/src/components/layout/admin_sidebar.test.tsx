import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, cleanup } from '@testing-library/react';
import AdminSidebar from './admin_sidebar';

vi.mock('next/navigation', () => ({
    usePathname: () => '/admin/accounts',
}));

describe('AdminSidebar component test', () => {
    afterEach(() => {
        cleanup();
    });

    it('should render all navigation links with correct href', () => {
        render(<AdminSidebar />);

        expect(screen.getByRole('link', { name: 'Zarządzanie kontami' })).toHaveAttribute('href', '/admin/accounts');
        expect(screen.getByRole('link', { name: 'Zarządzanie mesh' })).toHaveAttribute('href', '/admin/mesh');
        expect(screen.getByRole('link', { name: 'Zarządzanie stacjami' })).toHaveAttribute('href', '/admin/stations');
        expect(screen.getByRole('link', { name: 'Zarządzanie kluczami API' })).toHaveAttribute('href', '/admin/api-keys');
    });
});
