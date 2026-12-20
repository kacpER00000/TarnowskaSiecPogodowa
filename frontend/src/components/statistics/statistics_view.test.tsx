import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, waitFor, cleanup } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import QueryProvider from '@/src/providers/query_provider';
import { SessionProvider } from '@/src/providers/session_provider';
import StatisticsView from './statistics_view';
import { readingsApi, StationDTO, stationsApi, usersApi } from '@/src/api';

const userDTO = {
    userId: '2',
    email: 'test@example.com',
    login: 'test123',
    birthdate: '2004-06-28',
    role: 'user',
    active: true,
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

vi.mock('next/navigation', () => ({
    useRouter: () => ({
        push: vi.fn(),
        replace: vi.fn(),
        refresh: vi.fn(),
    }),
}));

vi.mock('./one_line_chart', () => ({
    default: ({ label, chartData }: { label: string; chartData: unknown[] }) => (
        <div data-testid="one-line-chart">
            {label} ({chartData.length})
        </div>
    ),
}));

vi.mock('./air_quality_chart', () => ({
    default: ({ historicAirQuality }: { historicAirQuality: unknown[] }) => (
        <div data-testid="air-quality-chart">
            AirQuality ({historicAirQuality.length})
        </div>
    ),
}));


describe("Statistics view test", () => {
    beforeEach(() => {
        vi.spyOn(usersApi, 'getLoggedUserInfo').mockResolvedValue(userDTO);
        vi.spyOn(stationsApi, 'getStations').mockResolvedValue(initialStations);
        vi.clearAllMocks();
    });

    afterEach(() => {
        cleanup();
        vi.restoreAllMocks();
    });

    const renderStatisticsView = () => {
        return render(
            <QueryProvider>
                <SessionProvider>
                    <StatisticsView/>
                </SessionProvider>
            </QueryProvider>
        )
    }

    it("should not show charts when data are empty", async () => {
        const getReadingsSpy = vi.spyOn(readingsApi, 'getReadingsByDateRange').mockResolvedValue([]);

        const user = userEvent.setup();

        renderStatisticsView();

        const select = await screen.findByRole("combobox");
        await user.click(select);

        const option = await screen.findByRole("option", { name: "Stacja Centrum (Tarnow Centrum)" });
        await user.click(option);

        await waitFor(() => {
            expect(getReadingsSpy).toHaveBeenCalledWith(
                "station-1",
                expect.objectContaining({
                    metricType: "temperature",
                    startDate: expect.any(String),
                    endDate: expect.any(String),
                })
            );
        });


        expect(await screen.findAllByTestId("no-readings")).toHaveLength(5);
    })

    it("should reload date after date change", async () => {
        const mockPoints = [
            { createdAt: '2026-12-18T10:00:00.000Z', value: 12.5 },
            { createdAt: '2026-12-18T11:00:00.000Z', value: 14.2 },
        ];

        const getReadingsSpy = vi.spyOn(readingsApi, 'getReadingsByDateRange').mockResolvedValue(mockPoints);

        const user = userEvent.setup();

        renderStatisticsView();

        const select = await screen.findByRole("combobox");
        await user.click(select);

        const option = await screen.findByRole("option", { name: "Stacja Centrum (Tarnow Centrum)" });
        await user.click(option);

        const datePickers = await screen.findAllByRole('button');

        getReadingsSpy.mockClear();

        await user.click(datePickers[0]);

        const day10 = screen.getAllByRole('button', { name: /10/ })[0];
        await user.click(day10);

        const day15 = screen.getAllByRole('button', { name: /15/ })[0];
        await user.click(day15);

        await waitFor(() => {
            expect(getReadingsSpy).toHaveBeenCalledWith(
                "station-1",
                expect.objectContaining({
                    metricType: "temperature",
                    startDate: expect.any(String),
                    endDate: expect.any(String),
                })
            );
        });
    })
})
