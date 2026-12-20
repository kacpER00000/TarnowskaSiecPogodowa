import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, waitFor, cleanup } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import QueryProvider from '@/src/providers/query_provider';
import {
    meshesApi,
    stationsApi,
    type MeshDTO,
    type MeshListDTO,
    type StationDTO,
} from '@/src/api';
import AdminMeshView from './admin_mesh_view';

const adminDTO = {
    userId: '1',
    email: 'admin@example.com',
    login: 'admin',
    birthdate: '1998-04-12',
    role: 'admin',
    active: true,
};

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
        owner: adminDTO,
    },
    {
        id: '2',
        name: 'Tarnow Moscice',
        description: 'Sensors monitoring air quality and temperature in Moscice',
        owner: userDTO,
    },
    {
        id: '3',
        name: 'Public Test Mesh',
        description: 'Unassigned mesh for testing purposes',
        owner: null,
    },
];

const makeMeshList = (
    meshes: MeshDTO[],
    page = 1,
    pageCount = 1,
    last = true
): MeshListDTO => ({
    meshes,
    page,
    pageCount,
    last,
});

describe('AdminMeshView test', () => {
    beforeEach(() => {
        vi.clearAllMocks();
        vi.spyOn(stationsApi, 'getStations').mockResolvedValue([]);
    });

    afterEach(() => {
        cleanup();
        vi.restoreAllMocks();
    });

    const renderAdminMeshView = () => {
        return render(
            <QueryProvider>
                <AdminMeshView />
            </QueryProvider>
        );
    };

    it('should render all meshes regardless of owner', async () => {
        vi.spyOn(meshesApi, 'getMeshesPaginated').mockResolvedValue(
            makeMeshList(initialMeshes)
        );

        renderAdminMeshView();

        expect(await screen.findAllByTestId('mesh-card')).toHaveLength(3);
    });

    it('should expand MeshCard', async () => {
        vi.spyOn(meshesApi, 'getMeshesPaginated').mockResolvedValue(
            makeMeshList(initialMeshes)
        );

        const user = userEvent.setup();
        renderAdminMeshView();

        await user.click(await screen.findByText('Tarnow Moscice'));

        expect(await screen.findByTestId('mesh-card-expanded')).toBeInTheDocument();
    });

    it('should edit Mesh', async () => {
        const editedName = 'Tarnow Moscice - Updated';
        const editedDescription =
            'Sensors monitoring air quality and temperature in Moscice - updated';
        const editedMesh: MeshDTO = {
            id: '2',
            name: editedName,
            description: editedDescription,
            owner: userDTO,
        };

        vi.spyOn(meshesApi, 'getMeshesPaginated')
            .mockResolvedValueOnce(makeMeshList(initialMeshes))
            .mockResolvedValueOnce(
                makeMeshList([
                    ...initialMeshes.filter((m) => m.id !== '2'),
                    editedMesh,
                ])
            );
        const updateMeshSpy = vi
            .spyOn(meshesApi, 'updateMesh')
            .mockResolvedValue(editedMesh);

        const user = userEvent.setup();
        renderAdminMeshView();

        await user.click(await screen.findByText('Tarnow Moscice'));
        expect(await screen.findByTestId('mesh-card-expanded')).toBeInTheDocument();

        const nameInput = await screen.findByLabelText('Nazwa');
        const descriptionInput = await screen.findByLabelText('Opis');

        await user.clear(nameInput);
        await user.type(nameInput, editedName);
        await user.clear(descriptionInput);
        await user.type(descriptionInput, editedDescription);

        await user.click(await screen.findByTestId('update-mesh-button'));

        await waitFor(() => {
            expect(updateMeshSpy).toHaveBeenCalledWith(editedMesh.id, {
                name: editedName,
                description: editedDescription,
            });
        });

        expect(await screen.findByText(editedName)).toBeInTheDocument();
    });

    it('should delete Mesh', async () => {
        vi.spyOn(meshesApi, 'getMeshesPaginated')
            .mockResolvedValueOnce(makeMeshList(initialMeshes))
            .mockResolvedValueOnce(
                makeMeshList(initialMeshes.filter((m) => m.id !== '2'))
            );
        const deleteMeshSpy = vi
            .spyOn(meshesApi, 'deleteMesh')
            .mockResolvedValue(undefined);

        const user = userEvent.setup();
        renderAdminMeshView();

        await user.click(await screen.findByText('Tarnow Moscice'));
        expect(await screen.findByTestId('mesh-card-expanded')).toBeInTheDocument();

        await user.click(await screen.findByTestId('delete-mesh-button'));

        await waitFor(() => {
            expect(deleteMeshSpy).toHaveBeenCalledWith('2');
        });

        await waitFor(() => {
            expect(screen.queryByText('Tarnow Moscice')).not.toBeInTheDocument();
        });
    });

    it('should delete stations from mesh', async () => {
        const meshStations: StationDTO[] = [
            {
                id: '1',
                name: 'Station test 1',
                lat: 50,
                lng: 50,
                elevation: 200,
                active: true,
                owner: userDTO,
                mesh: initialMeshes[1],
                createdAt: '1970-01-01',
                updatedAt: '1970-01-01',
            },
            {
                id: '2',
                name: 'Station test 2',
                lat: 50,
                lng: 50,
                elevation: 200,
                active: true,
                owner: userDTO,
                mesh: initialMeshes[1],
                createdAt: '1970-01-01',
                updatedAt: '1970-01-01',
            },
        ];

        vi.spyOn(meshesApi, 'getMeshesPaginated').mockResolvedValue(
            makeMeshList(initialMeshes)
        );
        vi.spyOn(stationsApi, 'getStations')
            .mockResolvedValueOnce(meshStations)
            .mockResolvedValueOnce([]);
        const deleteStationsSpy = vi
            .spyOn(meshesApi, 'deleteStationsFromMesh')
            .mockResolvedValue(undefined);

        const user = userEvent.setup();
        renderAdminMeshView();

        await user.click(await screen.findByText('Tarnow Moscice'));
        expect(await screen.findByTestId('mesh-card-expanded')).toBeInTheDocument();

        const checkboxes = await screen.findAllByRole('checkbox');
        await user.click(checkboxes[0]);
        await user.click(checkboxes[1]);

        await user.click(await screen.findByTestId('delete-station-from-mesh-button'));

        await waitFor(() => {
            expect(deleteStationsSpy).toHaveBeenCalledWith('2', ['1', '2']);
        });

        await waitFor(() => {
            expect(
                screen.queryByTestId('delete-station-from-mesh-button')
            ).not.toBeInTheDocument();
        });
    });

    it('should show validation error in add mesh dialog', async () => {
        vi.spyOn(meshesApi, 'getMeshesPaginated').mockResolvedValue(
            makeMeshList(initialMeshes)
        );

        const user = userEvent.setup();
        renderAdminMeshView();

        await user.click(await screen.findByTestId('open-mesh'));
        await user.click(screen.getByRole('button', { name: /dodaj mesh/i }));

        expect(await screen.findByTestId('validation-error')).toBeInTheDocument();
    });

    it('should successfully add mesh and close modal', async () => {
        const meshName = 'TestMesh';
        const description = 'This is test mesh';
        const newMesh: MeshDTO = {
            id: '4',
            name: meshName,
            description,
            owner: adminDTO,
        };

        const createMeshSpy = vi
            .spyOn(meshesApi, 'createMesh')
            .mockResolvedValue(newMesh);
        vi.spyOn(meshesApi, 'getMeshesPaginated')
            .mockResolvedValueOnce(makeMeshList(initialMeshes))
            .mockResolvedValueOnce(makeMeshList([...initialMeshes, newMesh]));

        const user = userEvent.setup();
        renderAdminMeshView();

        await user.click(await screen.findByTestId('open-mesh'));

        await user.type(screen.getByLabelText('Nazwa'), meshName);
        await user.type(screen.getByLabelText('Opis'), description);
        await user.click(screen.getByRole('button', { name: /dodaj mesh/i }));

        await waitFor(() => {
            expect(createMeshSpy).toHaveBeenCalledWith({
                name: meshName,
                description,
            });
        });

        await waitFor(() => {
            expect(screen.queryByTestId('opened-mesh-dialog')).not.toBeInTheDocument();
        });

        expect(await screen.findAllByTestId('mesh-card')).toHaveLength(4);
    });

    it('should filter meshes using search input', async () => {
        const getMeshesSpy = vi
            .spyOn(meshesApi, 'getMeshesPaginated')
            .mockResolvedValue(makeMeshList(initialMeshes));

        const user = userEvent.setup();
        renderAdminMeshView();

        await screen.findByText('Tarnow Moscice');

        const searchInput = screen.getByPlaceholderText(
            'Szukaj po nazwie, opisie lub właścicielu'
        );
        await user.type(searchInput, 'Moscice');

        await waitFor(() => {
            expect(getMeshesSpy).toHaveBeenCalledWith({
                page: 1,
                search: 'Moscice',
            });
        });
    });

    it('should load more meshes when clicking Załaduj więcej button', async () => {
        const secondPageMesh: MeshDTO = {
            id: '4',
            name: 'Tarnow Klikowa',
            description: 'Sensors in Klikowa',
            owner: adminDTO,
        };
        const getMeshesSpy = vi
            .spyOn(meshesApi, 'getMeshesPaginated')
            .mockResolvedValueOnce(makeMeshList(initialMeshes, 1, 2, false))
            .mockResolvedValueOnce(makeMeshList([secondPageMesh], 2, 2, true));

        const user = userEvent.setup();
        renderAdminMeshView();

        expect(await screen.findByText('Tarnow Centrum')).toBeInTheDocument();
        const loadMoreButton = screen.getByRole('button', { name: /załaduj więcej/i });
        await user.click(loadMoreButton);

        expect(await screen.findByText('Tarnow Klikowa')).toBeInTheDocument();
        expect(getMeshesSpy).toHaveBeenCalledWith({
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
