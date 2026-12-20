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
import AccountApiKeysView from './account_api_keys_view';

const userDTO = {
    userId: '2',
    email: 'test@example.com',
    login: 'test123',
    birthdate: '2004-06-28',
    role: 'user',
    active: true,
};

const activeKey: ApiKeyDTO = {
    id: 'key-000key001',
    keyHash: 'hash-1',
    stationId: null,
    userId: userDTO.userId,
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

const userStations: StationDTO[] = [
    {
        id: 'station-1',
        name: 'Stacja Nieaktywna',
        lat: 50.01,
        lng: 20.98,
        elevation: 210,
        active: false,
        owner: userDTO,
        mesh: null,
        createdAt: '2026-01-01T00:00:00.000Z',
        updatedAt: '2026-01-01T00:00:00.000Z',
    },
    {
        id: 'station-2',
        name: 'Stacja Aktywna',
        lat: 50.02,
        lng: 20.99,
        elevation: 215,
        active: true,
        owner: userDTO,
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

describe('AccountApiKeysView test', () => {
    beforeEach(() => {
        vi.clearAllMocks();
        vi.spyOn(usersApi, 'getLoggedUserInfo').mockResolvedValue(userDTO);
        vi.spyOn(stationsApi, 'getStations').mockResolvedValue(userStations);
    });

    afterEach(() => {
        cleanup();
        vi.restoreAllMocks();
    });

    const renderAccountApiKeysView = () => {
        return render(
            <QueryProvider>
                <SessionProvider>
                    <AccountApiKeysView />
                </SessionProvider>
            </QueryProvider>
        );
    };

    it('should render empty state when user has no api keys', async () => {
        vi.spyOn(apiKeysApi, 'getUserApiKeys').mockResolvedValue(makeApiKeyList([]));

        renderAccountApiKeysView();

        expect(await screen.findByText('Nie znaleziono kluczy')).toBeInTheDocument();
    });

    it('should create new api key and display raw key', async () => {
        const getKeysSpy = vi
            .spyOn(apiKeysApi, 'getUserApiKeys')
            .mockResolvedValueOnce(makeApiKeyList([]))
            .mockResolvedValueOnce(makeApiKeyList([activeKey]));
        const createKeySpy = vi.spyOn(apiKeysApi, 'createApiKey').mockResolvedValue({
            ...activeKey,
            apiKey: 'raw-secret-api-key-123',
        });

        const user = userEvent.setup();
        renderAccountApiKeysView();

        await waitFor(() => {
            expect(getKeysSpy).toHaveBeenCalledTimes(1);
        });

        const addButton = await screen.findByRole('button', { name: /dodaj klucz api/i });
        await user.click(addButton);

        await waitFor(() => {
            expect(createKeySpy).toHaveBeenCalledOnce();
        });

        expect(await screen.findByText('raw-secret-api-key-123')).toBeInTheDocument();
        expect(await screen.findByText('Klucz #key001')).toBeInTheDocument();
    });

    it('should show error alert when creating api key fails', async () => {
        const getKeysSpy = vi
            .spyOn(apiKeysApi, 'getUserApiKeys')
            .mockResolvedValue(makeApiKeyList([]));
        vi.spyOn(apiKeysApi, 'createApiKey').mockRejectedValue(
            new ApiError(400, 'Limit kluczy przekroczony')
        );

        const user = userEvent.setup();
        renderAccountApiKeysView();

        await waitFor(() => {
            expect(getKeysSpy).toHaveBeenCalledTimes(1);
        });

        const addButton = await screen.findByRole('button', { name: /dodaj klucz api/i });
        await user.click(addButton);

        const alert = await screen.findByRole('alert');
        expect(alert).toHaveTextContent('Limit kluczy przekroczony');
    });

    it('should expand api key card and assign it to an inactive station', async () => {
        const assignedKey: ApiKeyDTO = {
            ...activeKey,
            stationId: 'station-1',
        };
        vi.spyOn(apiKeysApi, 'getUserApiKeys')
            .mockResolvedValueOnce(makeApiKeyList([activeKey]))
            .mockResolvedValueOnce(makeApiKeyList([assignedKey]));
        const assignSpy = vi.spyOn(apiKeysApi, 'assignApiKey').mockResolvedValue(assignedKey);

        const user = userEvent.setup();
        renderAccountApiKeysView();

        await user.click(await screen.findByText('Klucz #key001'));

        expect(await screen.findByText('Stacja Nieaktywna')).toBeInTheDocument();
        expect(screen.queryByText('Stacja Aktywna')).not.toBeInTheDocument();

        const assignButton = screen.getByRole('button', { name: /przypisz do stacji/i });
        expect(assignButton).toBeDisabled();

        const radio = screen.getByRole('radio');
        await user.click(radio);
        expect(assignButton).toBeEnabled();

        await user.click(assignButton);

        await waitFor(() => {
            expect(assignSpy).toHaveBeenCalledWith(activeKey.id, {
                stationId: 'station-1',
            });
        });

        expect(await screen.findByText('Przypisana stacja')).toBeInTheDocument();
    });

    it('should revoke active api key', async () => {
        const revokedKey: ApiKeyDTO = {
            ...activeKey,
            revokedAt: '2026-12-18T12:00:00.000Z',
        };
        vi.spyOn(apiKeysApi, 'getUserApiKeys')
            .mockResolvedValueOnce(makeApiKeyList([activeKey]))
            .mockResolvedValueOnce(makeApiKeyList([revokedKey]));
        const revokeSpy = vi.spyOn(apiKeysApi, 'revokeApiKey').mockResolvedValue(undefined);

        const user = userEvent.setup();
        renderAccountApiKeysView();

        await user.click(await screen.findByText('Klucz #key001'));

        const revokeButton = await screen.findByRole('button', { name: /dezaktywuj klucz/i });
        await user.click(revokeButton);

        await waitFor(() => {
            expect(revokeSpy).toHaveBeenCalledWith(activeKey.id);
        });

        expect(await screen.findByText('Unieważniony')).toBeInTheDocument();
        await waitFor(() => {
            expect(
                screen.queryByRole('button', { name: /dezaktywuj klucz/i })
            ).not.toBeInTheDocument();
        });
    });

    it('should load more api keys when clicking Załaduj więcej button', async () => {
        const secondKey: ApiKeyDTO = {
            ...activeKey,
            id: 'key-000key002',
            keyHash: 'hash-2',
        };
        const getKeysSpy = vi
            .spyOn(apiKeysApi, 'getUserApiKeys')
            .mockResolvedValueOnce(makeApiKeyList([activeKey], 1, 2, false))
            .mockResolvedValueOnce(makeApiKeyList([secondKey], 2, 2, true));

        const user = userEvent.setup();
        renderAccountApiKeysView();

        expect(await screen.findByText('Klucz #key001')).toBeInTheDocument();
        const loadMoreButton = screen.getByRole('button', { name: /załaduj więcej/i });
        await user.click(loadMoreButton);

        expect(await screen.findByText('Klucz #key002')).toBeInTheDocument();
        expect(getKeysSpy).toHaveBeenCalledWith({ page: 2 });
        await waitFor(() => {
            expect(
                screen.queryByRole('button', { name: /załaduj więcej/i })
            ).not.toBeInTheDocument();
        });
    });
});
