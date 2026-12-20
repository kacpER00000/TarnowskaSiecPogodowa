import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, waitFor, cleanup } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import QueryProvider from '@/src/providers/query_provider';
import { SessionProvider } from '@/src/providers/session_provider';
import {
    ApiError,
    apiKeysApi,
    stationsApi,
    usersApi,
    type ApiKeyDTO,
    type ApiKeyListDTO,
    type StationDTO,
} from '@/src/api';
import ApiKeysView from './api_keys_view';

const adminDTO = {
    userId: '1',
    email: 'admin@example.com',
    login: 'admin',
    birthdate: '1998-04-12',
    role: 'admin',
    active: true,
};

const otherUserDTO = {
    userId: '2',
    email: 'user@example.com',
    login: 'janek',
    birthdate: '2002-09-15',
    role: 'user',
    active: true,
};

const adminKey: ApiKeyDTO = {
    id: 'key-000key001',
    keyHash: 'hash-1',
    stationId: null,
    userId: adminDTO.userId,
    expiresAt: '2099-01-01T00:00:00.000Z',
    revokedAt: null,
    lastUsedAt: '2026-12-01T00:00:00.000Z',
};

const otherUserKey: ApiKeyDTO = {
    id: 'key-000key002',
    keyHash: 'hash-2',
    stationId: null,
    userId: otherUserDTO.userId,
    expiresAt: '2099-01-01T00:00:00.000Z',
    revokedAt: null,
    lastUsedAt: '2026-12-01T00:00:00.000Z',
};

const makeApiKeyList = (
    apiKeys: ApiKeyDTO[],
    page = 1,
    pageCount = 1,
    last = true
): ApiKeyListDTO => ({
    apiKeys,
    page,
    pageCount,
    last,
});

const allStations: StationDTO[] = [
    {
        id: 'station-1',
        name: 'Stacja Admina Nieaktywna',
        lat: 50.01,
        lng: 20.98,
        elevation: 210,
        active: false,
        owner: adminDTO,
        mesh: null,
        createdAt: '2026-01-01T00:00:00.000Z',
        updatedAt: '2026-01-01T00:00:00.000Z',
    },
    {
        id: 'station-2',
        name: 'Stacja Admina Aktywna',
        lat: 50.02,
        lng: 20.99,
        elevation: 215,
        active: true,
        owner: adminDTO,
        mesh: null,
        createdAt: '2026-01-01T00:00:00.000Z',
        updatedAt: '2026-01-01T00:00:00.000Z',
    },
];

vi.mock('next/navigation', () => ({
    useRouter: () => ({
        push: vi.fn(),
        replace: vi.fn(),
        refresh: vi.fn(),
    }),
}));

describe('Admin ApiKeysView test', () => {
    beforeEach(() => {
        vi.clearAllMocks();
        vi.spyOn(usersApi, 'getLoggedUserInfo').mockResolvedValue(adminDTO);
        vi.spyOn(stationsApi, 'getStations').mockResolvedValue(allStations);
    });

    afterEach(() => {
        cleanup();
        vi.restoreAllMocks();
    });

    const renderApiKeysView = () => {
        return render(
            <QueryProvider>
                <SessionProvider>
                    <ApiKeysView />
                </SessionProvider>
            </QueryProvider>
        );
    };

    it('should render empty state when there are no api keys', async () => {
        vi.spyOn(apiKeysApi, 'getApiKeys').mockResolvedValue(makeApiKeyList([]));

        renderApiKeysView();

        expect(await screen.findByText('Nie znaleziono kluczy')).toBeInTheDocument();
    });

    it('should create new api key and display raw key', async () => {
        vi.spyOn(apiKeysApi, 'getApiKeys')
            .mockResolvedValueOnce(makeApiKeyList([]))
            .mockResolvedValueOnce(makeApiKeyList([adminKey]));
        const createKeySpy = vi.spyOn(apiKeysApi, 'createApiKey').mockResolvedValue({
            ...adminKey,
            apiKey: 'raw-admin-api-key-999',
        });

        const user = userEvent.setup();
        renderApiKeysView();

        const addButton = await screen.findByRole('button', { name: /dodaj klucz api/i });
        await user.click(addButton);

        await waitFor(() => {
            expect(createKeySpy).toHaveBeenCalledOnce();
        });

        expect(await screen.findByText('raw-admin-api-key-999')).toBeInTheDocument();
        expect(await screen.findByText('Klucz #key001')).toBeInTheDocument();
    });

    it('should show error alert when creating api key fails', async () => {
        vi.spyOn(apiKeysApi, 'getApiKeys').mockResolvedValue(makeApiKeyList([]));
        vi.spyOn(apiKeysApi, 'createApiKey').mockRejectedValue(
            new ApiError(500, 'Błąd serwera przy generowaniu klucza')
        );

        const user = userEvent.setup();
        renderApiKeysView();

        const addButton = await screen.findByRole('button', { name: /dodaj klucz api/i });
        await user.click(addButton);

        const alert = await screen.findByRole('alert');
        expect(alert).toHaveTextContent('Błąd serwera przy generowaniu klucza');
    });

    it('should expand own api key card and assign it to an inactive station', async () => {
        const assignedKey: ApiKeyDTO = {
            ...adminKey,
            stationId: 'station-1',
        };
        vi.spyOn(apiKeysApi, 'getApiKeys')
            .mockResolvedValueOnce(makeApiKeyList([adminKey]))
            .mockResolvedValueOnce(makeApiKeyList([assignedKey]));
        const assignSpy = vi.spyOn(apiKeysApi, 'assignApiKey').mockResolvedValue(assignedKey);

        const user = userEvent.setup();
        renderApiKeysView();

        await user.click(await screen.findByText('Klucz #key001'));

        expect(await screen.findByText('Stacja Admina Nieaktywna')).toBeInTheDocument();
        expect(screen.queryByText('Stacja Admina Aktywna')).not.toBeInTheDocument();

        const assignButton = screen.getByRole('button', { name: /przypisz do stacji/i });
        expect(assignButton).toBeDisabled();

        await user.click(screen.getByRole('radio'));
        expect(assignButton).toBeEnabled();

        await user.click(assignButton);

        await waitFor(() => {
            expect(assignSpy).toHaveBeenCalledWith(adminKey.id, {
                stationId: 'station-1',
            });
        });

        expect(await screen.findByText('Przypisana stacja')).toBeInTheDocument();
    });

    it('should allow admin to revoke another users active api key', async () => {
        const revokedKey: ApiKeyDTO = {
            ...otherUserKey,
            revokedAt: '2026-12-18T12:00:00.000Z',
        };
        vi.spyOn(apiKeysApi, 'getApiKeys')
            .mockResolvedValueOnce(makeApiKeyList([otherUserKey]))
            .mockResolvedValueOnce(makeApiKeyList([revokedKey]));
        const revokeSpy = vi.spyOn(apiKeysApi, 'revokeApiKey').mockResolvedValue(undefined);

        const user = userEvent.setup();
        renderApiKeysView();

        await user.click(await screen.findByText('Klucz #key002'));

        const revokeButton = await screen.findByRole('button', { name: /dezaktywuj klucz/i });
        await user.click(revokeButton);

        await waitFor(() => {
            expect(revokeSpy).toHaveBeenCalledWith(otherUserKey.id);
        });

        expect(await screen.findByText('Unieważniony')).toBeInTheDocument();
        await waitFor(() => {
            expect(
                screen.queryByRole('button', { name: /dezaktywuj klucz/i })
            ).not.toBeInTheDocument();
        });
    });

    it('should load more api keys when clicking Załaduj więcej button', async () => {
        const getApiKeysSpy = vi
            .spyOn(apiKeysApi, 'getApiKeys')
            .mockResolvedValueOnce(makeApiKeyList([adminKey], 1, 2, false))
            .mockResolvedValueOnce(makeApiKeyList([otherUserKey], 2, 2, true));

        const user = userEvent.setup();
        renderApiKeysView();

        expect(await screen.findByText('Klucz #key001')).toBeInTheDocument();
        const loadMoreButton = screen.getByRole('button', { name: /załaduj więcej/i });
        await user.click(loadMoreButton);

        expect(await screen.findByText('Klucz #key002')).toBeInTheDocument();
        expect(getApiKeysSpy).toHaveBeenCalledWith({ page: 2 });
        await waitFor(() => {
            expect(
                screen.queryByRole('button', { name: /załaduj więcej/i })
            ).not.toBeInTheDocument();
        });
    });
});
