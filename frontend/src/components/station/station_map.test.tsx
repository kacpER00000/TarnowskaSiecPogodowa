import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, waitFor, cleanup, act } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import QueryProvider from '@/src/providers/query_provider';
import { SessionProvider } from '@/src/providers/session_provider';
import { useRouter } from 'next/router';
import { refresh } from 'next/cache';
import { StationDTO } from '@/src/api/types/stations';
import { stationsApi, usersApi } from '@/src/api';
import StationMap from './station_map';
import { useMap } from '@/src/hooks/use_map';

const userDTO = {
    userId: '2',
    email: 'test@example.com',
    login: 'test123',
    birthdate: '2004-06-28',
    role: 'user',
};

const initialStations: StationDTO[] = [
    {
        id: 'station-1',
        name: 'Stacja Centrum',
        lat: 50.012,
        lng: 20.985,
        elevation: 210,
        active: true,
        owner: userDTO,
        mesh: {
            id: '1',
            name: 'Tarnow Centrum',
            description: 'Weather stations located in the city center',
            owner: userDTO,
        },
        createdAt: '2026-01-01T00:00:00.000Z',
        updatedAt: '2026-01-01T00:00:00.000Z',
    },
    {
        id: 'station-2',
        name: 'Stacja Nieaktywna',
        lat: 50.025,
        lng: 20.975,
        elevation: 220,
        active: false,
        owner: userDTO,
        mesh: {
            id: '1',
            name: 'Tarnow Centrum',
            description: 'Weather stations located in the city center',
            owner: userDTO,
        },
        createdAt: '2026-01-01T00:00:00.000Z',
        updatedAt: '2026-01-01T00:00:00.000Z',
    },
];

const mockPush = vi.fn();

vi.mock('next/navigation', () => ({
    useRouter: () => ({
        push: mockPush,
        replace: vi.fn(),
        refresh: vi.fn()
    })
}));

vi.mock("@/src/hooks/use_map", () => ({
    useMap: vi.fn(),
}));

describe("Station map component test", () => {
    beforeEach(() => {
        vi.spyOn(usersApi, 'getLoggedUserInfo').mockResolvedValue(userDTO);
        vi.spyOn(stationsApi, 'getStations').mockResolvedValue(initialStations);
        vi.clearAllMocks();
    });

    afterEach(() => {
        cleanup();
        vi.restoreAllMocks();
    });

    const renderStationMap = () => {
        return render(
            <QueryProvider>
                <SessionProvider>
                    <StationMap/>
                </SessionProvider>
            </QueryProvider>
        )
    }

    it("should show default text", async () => {
        vi.mocked(useMap).mockImplementation(() => {
            return {
                mapContainerRef: { current: null },
                loading: false,
                error: undefined,
            };
        });
        renderStationMap();
        expect(await screen.findByTestId("station-map-default-text")).toBeInTheDocument();
    })

    it("should show station details after click on marker", async () => {
        let triggerMarkerClick: ((stationId: string) => void) | undefined;
        vi.mocked(useMap).mockImplementation(({ clickMarkerAction }) => {
            triggerMarkerClick = clickMarkerAction
            return {
                mapContainerRef: { current: null },
                loading: false,
                error: undefined,
            };
        });
        renderStationMap();
        act(() => {
            triggerMarkerClick?.('station-1');
        });
        expect(await screen.findByTestId('station-details')).toBeInTheDocument();
        expect(await screen.findByTestId("station-readings-link")).toHaveAttribute('href','/stations/station-1');

    })
})



