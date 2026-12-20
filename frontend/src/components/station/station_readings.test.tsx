import { ReadingDTO, readingsApi, stationsApi, usersApi } from "@/src/api";
import QueryProvider from "@/src/providers/query_provider";
import { SessionProvider } from "@/src/providers/session_provider";
import { act, cleanup, render, screen} from "@testing-library/react";
import { describe, expect, it, vi, afterEach, beforeEach } from "vitest";
import StationReadingsView from "./station_readings";

const userDTO = {
    userId: '2',
    email: 'test@example.com',
    login: 'test123',
    birthdate: '2004-06-28',
    role: 'user',
    active: true,
};

const mockReading: ReadingDTO = {
    id: "1",
    stationId: "station-1",
    temperature: 18.4,
    feelTemperature: 17.8,
    pressure: 1015.2,
    humidity: 62,
    dewPoint: 11.0,
    windCurrentSpeed: 3.4,
    windGustSpeed: 6.1,
    windDirection: 225,
    rainPerHour: 0.0,
    indexUV: 3.2,
    pm25: 12.5,
    pm10: 21.0,
    createdAt: "2026-12-18T18:30:00.000Z",
};

const mockNewReading: ReadingDTO = {
    id: "1",
    stationId: "station-1",
    temperature: 19.4,
    feelTemperature: 18.8,
    pressure: 1025.2,
    humidity: 72,
    dewPoint: 9.0,
    windCurrentSpeed: 4.4,
    windGustSpeed: 7.1,
    windDirection: 235,
    rainPerHour: 1.0,
    indexUV: 4.2,
    pm25: 13.5,
    pm10: 22.0,
    createdAt: "2026-12-18T18:31:00.000Z",
};

const station = {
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
}

const { listeners, mockSocket } = vi.hoisted(() => {
    const listeners: Record<string, (...args: unknown[]) => void> = {};

    const mockSocket = {
        connected: true,
        connect: vi.fn(),
        on: vi.fn((event: string, cb: (...args: unknown[]) => void) => {
            listeners[event] = cb;
        }),
        off: vi.fn((event: string) => {
            delete listeners[event];
        }),
        emit: vi.fn(),
        disconnect: vi.fn(),
        io: {
            engine: {
                transport: {
                    name: "websocket",
                },
                on: vi.fn(),
                off: vi.fn(),
            },
        },
    };

    return { listeners, mockSocket };
});

vi.mock("socket.io-client", () => ({
    io: vi.fn(() => mockSocket),
}));


vi.mock('next/navigation', () => ({
    useRouter: () => ({
        push: vi.fn(),
        replace: vi.fn(),
        refresh: vi.fn(),
    }),
}));


describe("StationReadingsView component test", () => {
    beforeEach(() => {
        vi.spyOn(usersApi, 'getLoggedUserInfo').mockResolvedValue(userDTO);
        vi.spyOn(readingsApi, 'getLatestReadingByStationId').mockResolvedValue(mockReading);
        vi.spyOn(stationsApi, 'getStationById').mockResolvedValue(station);
        vi.clearAllMocks();
    })

    afterEach(() => {
        cleanup();
        vi.restoreAllMocks();
    })

    const renderStationReadings = () => {
        return render(
            <QueryProvider>
                <SessionProvider>
                    <StationReadingsView stationId={"station-1"}/>
                </SessionProvider>
            </QueryProvider>
        )
    }

    it("should show station name and latest reading", async () => {
        renderStationReadings();
        expect(await screen.findByRole("heading", { name: station.name })).toBeInTheDocument();
        expect(await screen.findByText(`${mockReading.temperature} ℃`)).toBeInTheDocument();
        expect(await screen.findByText(`${mockReading.feelTemperature} ℃`)).toBeInTheDocument();
        expect(await screen.findByText(`${mockReading.pressure} hPa`)).toBeInTheDocument();
        expect(await screen.findByText(`${mockReading.humidity} %`)).toBeInTheDocument();
        expect(await screen.findByText(`${mockReading.windCurrentSpeed} km/h`)).toBeInTheDocument();
        expect(await screen.findByText(`${mockReading.windGustSpeed} km/h`)).toBeInTheDocument();
        expect(await screen.findByText(`${mockReading.windDirection}° SW`)).toBeInTheDocument();
        expect(await screen.findByText(mockReading.indexUV)).toBeInTheDocument();
        expect(
            await screen.findByText(
                (_, el) => el?.tagName === "P" && el.textContent === `${mockReading.pm10} ug/m3`
            )
        ).toBeInTheDocument();
        expect(
            await screen.findByText(
                (_, el) => el?.tagName === "P" && el.textContent === `${mockReading.pm25} ug/m3`
            )
        ).toBeInTheDocument();
    })

    it("should emit join to room signal when entering resource", () => {
        renderStationReadings();
        expect(mockSocket.emit).toHaveBeenCalledWith('join-station', 'station-1');
    })

    it("should automatically update ui after receiving new reading", () => {
        renderStationReadings();
        act(() => {
            listeners["reading"]?.(mockNewReading);
        });
        expect(screen.getByText(`${mockNewReading.temperature} ℃`)).toBeInTheDocument();
        expect(screen.getByText(`${mockNewReading.feelTemperature} ℃`)).toBeInTheDocument();
        expect(screen.getByText(`${mockNewReading.pressure} hPa`)).toBeInTheDocument();
        expect(screen.getByText(`${mockNewReading.humidity} %`)).toBeInTheDocument();
        expect(screen.getByText(`${mockNewReading.windCurrentSpeed} km/h`)).toBeInTheDocument();
        expect(screen.getByText(`${mockNewReading.windGustSpeed} km/h`)).toBeInTheDocument();
        expect(screen.getByText(`${mockNewReading.windDirection}° SW`)).toBeInTheDocument();
        expect(screen.getByText(mockNewReading.indexUV)).toBeInTheDocument();
        expect(
            screen.getByText(
                (_, el) => el?.tagName === "P" && el.textContent === `${mockNewReading.pm10} ug/m3`
            )
        ).toBeInTheDocument();
        expect(
            screen.getByText(
                (_, el) => el?.tagName === "P" && el.textContent === `${mockNewReading.pm25} ug/m3`
            )
        ).toBeInTheDocument();
    })

    it("should emit leave-station on unmount", () => {
        const { unmount } = renderStationReadings();

        unmount();

        expect(mockSocket.emit).toHaveBeenCalledWith("leave-station", "station-1");
    });
})