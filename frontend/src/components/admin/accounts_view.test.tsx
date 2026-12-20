import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, waitFor, cleanup } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import QueryProvider from '@/src/providers/query_provider';
import { ApiError, usersApi, type UserDTO, type UserListDTO } from '@/src/api';
import AccountsView from './accounts_view';

const initialUsers: UserDTO[] = [
    {
        userId: '1',
        email: 'admin@example.com',
        login: 'admin',
        birthdate: '1998-04-12',
        role: 'admin',
        active: true,
    },
    {
        userId: '2',
        email: 'jan@example.com',
        login: 'janek',
        birthdate: '2002-09-15',
        role: 'user',
        active: true,
    },
];

const initialUserList: UserListDTO = {
    users: initialUsers,
    page: 1,
    pageCount: 1,
    last: true,
};

const emptyUserList: UserListDTO = {
    users: [],
    page: 1,
    pageCount: 1,
    last: true,
};

describe('AccountsView test', () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    afterEach(() => {
        cleanup();
        vi.restoreAllMocks();
    });

    const renderAccountsView = () => {
        return render(
            <QueryProvider>
                <AccountsView />
            </QueryProvider>
        );
    };

    it('should render empty state when there are no accounts', async () => {
        vi.spyOn(usersApi, 'getUsers').mockResolvedValue(emptyUserList);

        renderAccountsView();

        expect(await screen.findByText('Nie znaleziono kont')).toBeInTheDocument();
    });

    it('should render accounts list', async () => {
        vi.spyOn(usersApi, 'getUsers')
            .mockResolvedValueOnce(initialUserList);

        renderAccountsView();

        expect(await screen.findByText('admin')).toBeInTheDocument();
        expect(screen.getByText('admin@example.com')).toBeInTheDocument();
        expect(screen.getByText('janek')).toBeInTheDocument();
        expect(screen.getByText('jan@example.com')).toBeInTheDocument();
    });

    it('should deactivate user account', async () => {
        vi.spyOn(usersApi, 'getUsers')
            .mockResolvedValueOnce(initialUserList)
            .mockResolvedValueOnce({
                users: [{
                    userId: '1',
                    email: 'admin@example.com',
                    login: 'admin',
                    birthdate: '1998-04-12',
                    role: 'admin',
                    active: true,
                },
                {
                    userId: '2',
                    email: 'jan@example.com',
                    login: 'janek',
                    birthdate: '2002-09-15',
                    role: 'user',
                    active: false,
                }],
                page: 1,
                pageCount: 1,
                last: true,
        });
        const deactivateSpy = vi
            .spyOn(usersApi, 'changeUserActiveStatus')
            .mockResolvedValue({ message: 'Konto dezaktywowane', active: false });

        const user = userEvent.setup();
        renderAccountsView();

        const deactivateButtons = await screen.findAllByRole('button', {
            name: /dezaktywuj/i,
        });
        await user.click(deactivateButtons[1]);

        await waitFor(() => {
            expect(deactivateSpy).toHaveBeenCalledWith('2', { active: false });
        });

        expect(await screen.findByRole('button', {
            name: /^aktywuj$/i,
        })).toBeInTheDocument();
    });

    it('should activate user account', async () => {
        vi.spyOn(usersApi, 'getUsers')
            .mockResolvedValueOnce({
                users: [{
                    userId: '1',
                    email: 'admin@example.com',
                    login: 'admin',
                    birthdate: '1998-04-12',
                    role: 'admin',
                    active: true,
                },
                {
                    userId: '2',
                    email: 'jan@example.com',
                    login: 'janek',
                    birthdate: '2002-09-15',
                    role: 'user',
                    active: false,
                }],
                page: 1,
                pageCount: 1,
                last: true,
            })
            .mockResolvedValueOnce(initialUserList);
        const activateSpy = vi
            .spyOn(usersApi, 'changeUserActiveStatus')
            .mockResolvedValue({ message: 'Konto aktywowane', active: true });

        const user = userEvent.setup();
        renderAccountsView();

        const activateButton = await screen.findByRole('button', {
            name: /^aktywuj$/i,
        });
        await user.click(activateButton);

        await waitFor(() => {
            expect(activateSpy).toHaveBeenCalledWith('2', { active: true });
        });

        await waitFor(() => {
            expect(
                screen.getAllByRole('button', { name: /^dezaktywuj$/i })
            ).toHaveLength(2);
        });
    });

    it('should show error alert when deactivating account fails', async () => {
        vi.spyOn(usersApi, 'getUsers').mockResolvedValue(initialUserList);
        vi.spyOn(usersApi, 'changeUserActiveStatus').mockRejectedValue(
            new ApiError(403, 'Nie można dezaktywować tego konta')
        );

        const user = userEvent.setup();
        renderAccountsView();

        const deactivateButtons = await screen.findAllByRole('button', {
            name: /^dezaktywuj$/i,
        });
        await user.click(deactivateButtons[0]);

        const alert = await screen.findByRole('alert');
        expect(alert).toHaveTextContent('Nie można dezaktywować tego konta');
    });

    it('should filter accounts using search input', async () => {
        const getUsersSpy = vi
            .spyOn(usersApi, 'getUsers')
            .mockResolvedValue(initialUserList);

        const user = userEvent.setup();
        renderAccountsView();

        await screen.findByText('janek');

        const searchInput = screen.getByPlaceholderText('Szukaj po loginie lub e-mailu');
        await user.type(searchInput, 'janek');

        await waitFor(() => {
            expect(getUsersSpy).toHaveBeenCalledWith({
                page: 1,
                search: 'janek',
            });
        });
    });

    it('should load more accounts when clicking Załaduj więcej button', async () => {
        const secondPageUser: UserDTO = {
            userId: '3',
            email: 'anna@example.com',
            login: 'anna99',
            birthdate: '2000-01-01',
            role: 'user',
            active: true,
        };
        const getUsersSpy = vi
            .spyOn(usersApi, 'getUsers')
            .mockResolvedValueOnce({
                users: initialUsers,
                page: 1,
                pageCount: 2,
                last: false,
            })
            .mockResolvedValueOnce({
                users: [secondPageUser],
                page: 2,
                pageCount: 2,
                last: true,
            });

        const user = userEvent.setup();
        renderAccountsView();

        expect(await screen.findByText('janek')).toBeInTheDocument();
        const loadMoreButton = screen.getByRole('button', { name: /załaduj więcej/i });
        await user.click(loadMoreButton);

        expect(await screen.findByText('anna99')).toBeInTheDocument();
        expect(getUsersSpy).toHaveBeenCalledWith({
            page: 2,
            search: undefined,
        });
        await waitFor(() => {
            expect(
                screen.queryByRole('button', { name: /załaduj więcej/i })
            ).not.toBeInTheDocument();
        });
    });
});
