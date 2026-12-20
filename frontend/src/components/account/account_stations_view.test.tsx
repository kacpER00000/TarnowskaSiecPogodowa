import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, waitFor, cleanup, act } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import QueryProvider from '@/src/providers/query_provider';
import { SessionProvider } from '@/src/providers/session_provider';
import {
    meshesApi,
    stationsApi,
    usersApi,
    type MeshDTO,
    type StationDTO,
    type StationListDTO,
} from '@/src/api';
import AccountStationsView from './account_stations_view';
import { LatLng } from 'leaflet';
import { useMap } from '@/src/hooks/use_map';

const userDTO = {
    userId: '2',
    email: 'test@example.com',
    login: 'test123',
    birthdate: '2004-06-28',
    role: 'user',
    active: true,
};

const initialMeshes: MeshDTO[] = [
    {
        id: '1',
        name: 'Tarnow Centrum',
        description: 'Weather stations located in the city center',
        owner: userDTO,
    },
    {
        id: '2',
        name: 'Tarnow Moscice',
        description: 'Sensors monitoring air quality and temperature in Moscice',
        owner: userDTO,
    },
];

const initialStations: StationDTO[] = [
    {
        id: 'station-1',
        name: 'Stacja Centrum',
        lat: 50.012,
        lng: 20.985,
        elevation: 210,
        active: true,
        owner: userDTO,
        mesh: initialMeshes[0],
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
        mesh: null,
        createdAt: '2026-01-01T00:00:00.000Z',
        updatedAt: '2026-01-01T00:00:00.000Z',
    },
];

const makeStationList = (
    stations: StationDTO[],
    page = 1,
    pageCount = 1,
    last = true
): StationListDTO => ({
    stations,
    page,
    pageCount,
    last,
});

vi.mock('next/navigation', () => ({
    useRouter: () => ({
        push: vi.fn(),
        replace: vi.fn(),
        refresh: vi.fn(),
    }),
}));

vi.mock("@/src/hooks/use_map", () => ({
    useMap: vi.fn(),
}));

describe('AccountStationsView test', () => {
    beforeEach(() => {
        vi.clearAllMocks();
        vi.spyOn(usersApi, 'getLoggedUserInfo').mockResolvedValue(userDTO);
        vi.spyOn(meshesApi, 'getMeshes').mockResolvedValue(initialMeshes);
    });

    afterEach(() => {
        cleanup();
        vi.restoreAllMocks();
    });

    const renderAccountStationsView = () => {
        return render(
            <QueryProvider>
                <SessionProvider>
                    <AccountStationsView />
                </SessionProvider>
            </QueryProvider>
        );
    };

    it('should render empty state when user has no stations', async () => {
        const getStationsSpy = vi
            .spyOn(stationsApi, 'getStationsPaginated')
            .mockResolvedValue(makeStationList([]));

        renderAccountStationsView();

        await waitFor(() => {
            expect(getStationsSpy).toHaveBeenCalledTimes(1);
        });

        expect(await screen.findByText('Nie znaleziono stacji')).toBeInTheDocument();
    });

    it('should render stations list and expand station card', async () => {
        vi.spyOn(stationsApi, 'getStationsPaginated').mockResolvedValue(
            makeStationList(initialStations)
        );

        const user = userEvent.setup();
        renderAccountStationsView();

        expect(await screen.findByText('Stacja Centrum')).toBeInTheDocument();
        expect(screen.getByText('Stacja Nieaktywna')).toBeInTheDocument();

        await user.click(screen.getByText('Stacja Centrum'));

        expect(await screen.findByRole('button', { name: /aktualizuj/i })).toBeInTheDocument();
        expect(screen.getByRole('button', { name: /usuń stacje/i })).toBeInTheDocument();
    });

    it('should show validation error when updating station with empty name', async () => {
        vi.spyOn(stationsApi, 'getStationsPaginated').mockResolvedValue(
            makeStationList(initialStations)
        );
        const updateSpy = vi.spyOn(stationsApi, 'updateStation');

        const user = userEvent.setup();
        renderAccountStationsView();

        await user.click(await screen.findByText('Stacja Centrum'));

        const nameInput = await screen.findByDisplayValue('Stacja Centrum');
        await user.clear(nameInput);

        await user.click(screen.getByRole('button', { name: /aktualizuj/i }));

        const alert = await screen.findByRole('alert');
        expect(alert).toHaveTextContent('Uzupełnij poprawnie nazwę oraz pola liczbowe.');
        expect(updateSpy).not.toHaveBeenCalled();
    });

    it('should edit station and change its mesh', async () => {
        const updatedStation: StationDTO = {
            ...initialStations[0],
            name: 'Stacja Centrum - Updated',
            lat: 50.1,
            lng: 21.0,
            elevation: 250,
            mesh: initialMeshes[1],
        };

        vi.spyOn(stationsApi, 'getStationsPaginated')
            .mockResolvedValueOnce(makeStationList(initialStations))
            .mockResolvedValueOnce(
                makeStationList([updatedStation, initialStations[1]])
            );
        const updateSpy = vi
            .spyOn(stationsApi, 'updateStation')
            .mockResolvedValue(updatedStation);

        const user = userEvent.setup();
        renderAccountStationsView();

        await user.click(await screen.findByText('Stacja Centrum'));

        const nameInput = await screen.findByDisplayValue('Stacja Centrum');
        const latInput = screen.getByDisplayValue('50.012');
        const lngInput = screen.getByDisplayValue('20.985');
        const elevationInput = screen.getByDisplayValue('210');

        await user.clear(nameInput);
        await user.type(nameInput, 'Stacja Centrum - Updated');
        await user.clear(latInput);
        await user.type(latInput, '50.1');
        await user.clear(lngInput);
        await user.type(lngInput, '21');
        await user.clear(elevationInput);
        await user.type(elevationInput, '250');

        const meshRadio = screen.getByRole('radio');
        await user.click(meshRadio);

        await user.click(screen.getByRole('button', { name: /aktualizuj/i }));

        await waitFor(() => {
            expect(updateSpy).toHaveBeenCalledWith('station-1', {
                name: 'Stacja Centrum - Updated',
                lat: 50.1,
                lng: 21,
                elevation: 250,
                meshId: '2',
            });
        });

        expect(await screen.findByText('Stacja Centrum - Updated')).toBeInTheDocument();
    });

    it('should delete active station', async () => {
        vi.spyOn(stationsApi, 'getStationsPaginated')
            .mockResolvedValueOnce(makeStationList(initialStations))
            .mockResolvedValueOnce(makeStationList([initialStations[1]]));
        const deleteSpy = vi
            .spyOn(stationsApi, 'deleteStation')
            .mockResolvedValue(undefined);

        const user = userEvent.setup();
        renderAccountStationsView();

        await user.click(await screen.findByText('Stacja Centrum'));
        await user.click(await screen.findByRole('button', { name: /usuń stacje/i }));

        await waitFor(() => {
            expect(deleteSpy).toHaveBeenCalledWith('station-1');
        });

        await waitFor(() => {
            expect(screen.queryByText('Stacja Centrum')).not.toBeInTheDocument();
        });
    });

    it('should not show delete button for inactive station', async () => {
        vi.spyOn(stationsApi, 'getStationsPaginated').mockResolvedValue(
            makeStationList(initialStations)
        );

        const user = userEvent.setup();
        renderAccountStationsView();

        await user.click(await screen.findByText('Stacja Nieaktywna'));

        expect(await screen.findByRole('button', { name: /aktualizuj/i })).toBeInTheDocument();
        expect(screen.queryByRole('button', { name: /usuń stacje/i })).not.toBeInTheDocument();
    });

    it('should filter stations using search input', async () => {
        const getStationsSpy = vi
            .spyOn(stationsApi, 'getStationsPaginated')
            .mockResolvedValue(makeStationList(initialStations));

        const user = userEvent.setup();
        renderAccountStationsView();

        await screen.findByText('Stacja Centrum');

        const searchInput = screen.getByPlaceholderText(
            'Szukaj po nazwie stacji lub mesha'
        );
        await user.type(searchInput, 'Centrum');

        await waitFor(() => {
            expect(getStationsSpy).toHaveBeenCalledWith({
                page: 1,
                ownerId: userDTO.userId,
                search: 'Centrum',
            });
        });
    });

    it('should add new station', async () => {
        const newStation = {
            id: 'station-99',
            name: 'New Station',
            lat: 50.012,
            lng: 20.985,
            elevation: 210,
            active: true,
            owner: userDTO,
            mesh: initialMeshes[0],
            createdAt: '2026-01-01T00:00:00.000Z',
            updatedAt: '2026-01-01T00:00:00.000Z',
        }
        vi.spyOn(stationsApi, 'getStationsPaginated')
            .mockResolvedValueOnce(makeStationList(initialStations))
            .mockResolvedValueOnce(
                makeStationList([...initialStations, newStation])
            );

        const addStationSpy = vi.spyOn(stationsApi, 'createStation').mockResolvedValue(newStation);
            
        let triggerMapClick: ((latlng: LatLng) => void) | undefined;

        vi.mocked(useMap).mockImplementation(({ addMarkerAction }) => {
            triggerMapClick = addMarkerAction;
            return {
                mapContainerRef: { current: null },
                loading: false,
                error: undefined,
            };
        });

        const user = userEvent.setup();

        renderAccountStationsView();

        await screen.findByText('Stacja Centrum');

        await user.click(screen.getByTestId("add-station-dialog-open"));

        expect(await screen.findByTestId("add-station-dialog-opened")).toBeInTheDocument();

        const stationNameInput = await screen.findByLabelText("Nazwa");
        const stationLatitudeInput = await screen.findByLabelText("Szerokość geograficzna");
        const stationLongitudeInput = await screen.findByLabelText("Długość geograficzna");
        const stationElevationInput = await screen.findByLabelText("Wysokość n.p.m");

        await user.type(stationNameInput, 'New Station');
        await user.type(stationElevationInput, "210");

        act(() => {
            triggerMapClick?.({ lat: 50.012, lng: 20.985 } as LatLng);
        });

        expect(stationLatitudeInput).toHaveValue("50.012000");
        expect(stationLongitudeInput).toHaveValue("20.985000");
        
        const radios = await screen.findAllByRole("radio");
        await user.click(radios[0]);

        await user.click(await screen.findByTestId("add-station-button"));

        await waitFor(() => {
            expect(addStationSpy).toHaveBeenCalledWith({
                    name: 'New Station',
                    lat: 50.012,
                    lng: 20.985,
                    elevation: 210,
                    meshId: "1"
            })
        })

        await waitFor(() => {
            expect(screen.queryByTestId("add-station-dialog-opened")).not.toBeInTheDocument();
        })

        expect(await screen.findAllByTestId("station-card")).toHaveLength(3);

    })

    it('should load more stations when clicking Załaduj więcej button', async () => {
        const secondPageStation: StationDTO = {
            ...initialStations[0],
            id: 'station-3',
            name: 'Stacja Strona 2',
        };
        const getStationsSpy = vi
            .spyOn(stationsApi, 'getStationsPaginated')
            .mockResolvedValueOnce(makeStationList(initialStations, 1, 2, false))
            .mockResolvedValueOnce(makeStationList([secondPageStation], 2, 2, true));

        const user = userEvent.setup();
        renderAccountStationsView();

        expect(await screen.findByText('Stacja Centrum')).toBeInTheDocument();
        const loadMoreButton = screen.getByRole('button', { name: /załaduj więcej/i });
        await user.click(loadMoreButton);

        expect(await screen.findByText('Stacja Strona 2')).toBeInTheDocument();
        expect(getStationsSpy).toHaveBeenCalledWith({
            page: 2,
            ownerId: userDTO.userId,
            search: undefined,
        });
        await waitFor(() => {
            expect(
                screen.queryByRole('button', { name: /załaduj więcej/i })
            ).not.toBeInTheDocument();
        });
    });
});
