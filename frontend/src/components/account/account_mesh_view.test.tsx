import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, waitFor, cleanup } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import QueryProvider from '@/src/providers/query_provider';
import { API_BASE_URL, ApiError, authApi, meshesApi, stationsApi, updateMesh, usersApi } from '@/src/api';
import { refresh } from 'next/cache';
import { SessionProvider } from '@/src/providers/session_provider';
import { useRouter } from 'next/router';
import AccountMeshView from './account_mesh_view';

const userDTO = {
    userId: "2",
    email: "test@example.com",
    login: "test123",
    birthdate: '2004-06-28',
    role: 'user'
};


const initialMeshes = [
    {
        id: "1",
        name: "Tarnow Centrum",
        description: "Weather stations located in the city center",
        owner: {
            userId: "1",
            email: "admin@example.com",
            login: "admin",
            birthdate: "1998-04-12",
            role: "admin",
        },
    },
    {
        id: "2",
        name: "Tarnow Moscice",
        description: "Sensors monitoring air quality and temperature in Moscice",
        owner: userDTO,
    },
    {
        id: "3",
        name: "Public Test Mesh",
        description: "Unassigned mesh for testing purposes",
        owner: null,
    },
];

vi.mock('next/navigation', () => ({
    useRouter: () => ({
        push: vi.fn(),
        replace: vi.fn(),
        refresh: vi.fn()
    })
}))

describe("Account mesh view test", () => {
    beforeEach(() => {
        vi.clearAllMocks();
        vi.spyOn(usersApi, 'getLoggedUserInfo').mockResolvedValue(userDTO);
        vi.spyOn(stationsApi, 'getStations').mockResolvedValue([]);
    })

    afterEach(() => {
        cleanup();
        vi.restoreAllMocks();
    })

    const renderAccountMeshView = () => {
        return render(
            <QueryProvider>
                <SessionProvider>
                    <AccountMeshView/>
                </SessionProvider>
            </QueryProvider>
        )
    }

    it('should have one MeshCard', async () => {
        vi.spyOn(meshesApi, 'getMeshes').mockResolvedValue(initialMeshes);
        renderAccountMeshView();
        expect(await screen.findAllByTestId("mesh-card")).toHaveLength(1);
    })

    it('should expand MeshCard', async () => {
        vi.spyOn(meshesApi, 'getMeshes').mockResolvedValue(initialMeshes);
        const user = userEvent.setup();
        renderAccountMeshView();
        await user.click(await screen.findByText("Tarnow Moscice"));
        expect(await screen.findByTestId("mesh-card-expanded")).toBeInTheDocument();
    })

    it('should edit Mesh', async () => {
        const editedName = "Tarnow Moscice - Updated";
        const editedDescription = "Sensors monitoring air quality and temperature in Moscice - updated";
        const editedMesh = {
            id: "2",
            name: editedName,
            description: editedDescription,
            owner: userDTO,
        }
        vi.spyOn(meshesApi, 'getMeshes').mockResolvedValueOnce(initialMeshes).mockResolvedValueOnce([...(initialMeshes.filter(m => m.id !== "2")), editedMesh]);
        const updateMesh = vi.spyOn(meshesApi, 'updateMesh').mockResolvedValue(editedMesh);
        const user = userEvent.setup();
        renderAccountMeshView();
        await user.click(await screen.findByText("Tarnow Moscice"));
        expect(await screen.findByTestId("mesh-card-expanded")).toBeInTheDocument();

        const nameInput = await screen.findByLabelText("Nazwa");
        const descriptionInput = await screen.findByLabelText("Opis");

        await user.clear(nameInput);
        await user.type(nameInput, editedName);
        await user.clear(descriptionInput);
        await user.type(descriptionInput, editedDescription);

        await user.click(await screen.findByTestId("update-mesh-button"))

        await waitFor(() => {
            expect(updateMesh).toHaveBeenCalledWith(editedMesh.id, {
                name: editedName,
                description: editedDescription,
            });
        });

        await screen.findByText(editedName);

    })

    it('should delete Mesh', async () => {
        vi.spyOn(meshesApi, 'getMeshes').mockResolvedValueOnce(initialMeshes).mockResolvedValueOnce([...(initialMeshes.filter(m => m.id !== "2"))]);
        const deleteMesh = vi.spyOn(meshesApi, 'deleteMesh').mockResolvedValue(undefined);
        const user = userEvent.setup();
        renderAccountMeshView();
        await user.click(await screen.findByText("Tarnow Moscice"));
        expect(await screen.findByTestId("mesh-card-expanded")).toBeInTheDocument();

        const deleteMeshButton = await screen.findByTestId("delete-mesh-button");
        await user.click(deleteMeshButton);

        await waitFor(() => {
            expect(deleteMesh).toHaveBeenCalledWith("2");
        });

        await waitFor(() => {
            expect(screen.queryByText("Tarnow Moscice")).not.toBeInTheDocument();
        })
    })

    it('should delete station from mesh', async () => {
        vi.spyOn(meshesApi, 'getMeshes').mockResolvedValue(initialMeshes);
        vi.spyOn(stationsApi, 'getStations').mockResolvedValueOnce([
            {
                id: "1",
                name: "Station test 1",
                lat: 50,
                lng: 50,
                elevation: 200,
                active: true,
                owner: userDTO,
                mesh: {
                    id: "2",
                    name: "Tarnow Moscice",
                    description: "Sensors monitoring air quality and temperature in Moscice",
                    owner: userDTO,
                },
                createdAt: '1970-01-01',
                updatedAt: '1970-01-01'
            },
            {
                id: "2",
                name: "Station test 2",
                lat: 50,
                lng: 50,
                elevation: 200,
                active: true,
                owner: userDTO,
                mesh: {
                    id: "2",
                    name: "Tarnow Moscice",
                    description: "Sensors monitoring air quality and temperature in Moscice",
                    owner: userDTO,
                },
                createdAt: '1970-01-01',
                updatedAt: '1970-01-01'
            },
            {
                id: "3",
                name: "Station test 3",
                lat: 50,
                lng: 50,
                elevation: 200,
                active: true,
                owner: userDTO,
                mesh: null,
                createdAt: '1970-01-01',
                updatedAt: '1970-01-01'
            }
        ]).mockResolvedValueOnce([
            {
                id: "1",
                name: "Station test 1",
                lat: 50,
                lng: 50,
                elevation: 200,
                active: true,
                owner: userDTO,
                mesh: null,
                createdAt: '1970-01-01',
                updatedAt: '1970-01-01'
            },
            {
                id: "2",
                name: "Station test 2",
                lat: 50,
                lng: 50,
                elevation: 200,
                active: true,
                owner: userDTO,
                mesh: null,
                createdAt: '1970-01-01',
                updatedAt: '1970-01-01'
            },
            {
                id: "3",
                name: "Station test 3",
                lat: 50,
                lng: 50,
                elevation: 200,
                active: true,
                owner: userDTO,
                mesh: null,
                createdAt: '1970-01-01',
                updatedAt: '1970-01-01'
            }
        ]);
        const deleteStationsFromMesh = vi.spyOn(meshesApi, 'deleteStationsFromMesh').mockResolvedValue(undefined);
        const user = userEvent.setup();
        renderAccountMeshView();
        await user.click(await screen.findByText("Tarnow Moscice"));
        expect(await screen.findByTestId("mesh-card-expanded")).toBeInTheDocument();

        const checkboxes = await screen.findAllByRole('checkbox');
        await user.click(checkboxes[0]);
        await user.click(checkboxes[1]);

        await user.click(await screen.findByTestId("delete-station-from-mesh-button"));

        await waitFor(() => {
            expect(deleteStationsFromMesh).toHaveBeenCalledWith("2", ["1","2"]);
        })

        await waitFor(() => {
            expect(screen.queryByTestId("delete-station-from-mesh-button")).not.toBeInTheDocument();
        })

    })

    it('should open add mesh dialog', async () => {
        vi.spyOn(meshesApi, 'getMeshes').mockResolvedValue(initialMeshes);
        
        const user = userEvent.setup();

        renderAccountMeshView();
        
        const openDialogButton = await screen.findByTestId("open-mesh");

        await user.click(openDialogButton);

        expect(await screen.findByTestId('opened-mesh-dialog')).toBeInTheDocument();
    })

    it('should show validation error in add mesh dialog', async () => {
        vi.spyOn(meshesApi, 'getMeshes').mockResolvedValue(initialMeshes);

        const user = userEvent.setup();

        renderAccountMeshView();
        
        const openDialogButton = await screen.findByTestId("open-mesh");

        await user.click(openDialogButton);

        const addMeshButton = screen.getByRole('button', {name: /dodaj mesh/i});

        await user.click(addMeshButton);

        expect(await screen.findByTestId('validation-error')).toBeInTheDocument();
    })

    it("should successfully add mesh and close modal", async () => {
        const meshName = "TestMesh";
        const description = "This is test mesh";
        const newMesh = {
            id: "4",
            name: meshName,
            description: description,
            owner: userDTO
        };
        const createMeshSpy = vi.spyOn(meshesApi, 'createMesh').mockResolvedValue(newMesh);
        vi.spyOn(meshesApi, 'getMeshes').mockResolvedValueOnce(initialMeshes).mockResolvedValueOnce([...initialMeshes, newMesh]);

        const user = userEvent.setup();

        renderAccountMeshView();

        const openDialogButton = await screen.findByTestId("open-mesh");
        await user.click(openDialogButton);

        const nameInput = screen.getByLabelText("Nazwa");
        const descriptionInput = screen.getByLabelText("Opis");

        await user.type(nameInput, meshName);
        await user.type(descriptionInput, description);

        const addMeshButton = screen.getByRole('button', {name: /dodaj mesh/i});
        await user.click(addMeshButton);

        await waitFor(() => {
            expect(createMeshSpy).toHaveBeenCalledWith({
                name: meshName,
                description: description,
            });
        })

        await waitFor(() => {
            expect(screen.queryByTestId('opened-mesh-dialog')).not.toBeInTheDocument();
        });

        expect(await screen.findAllByTestId("mesh-card")).toHaveLength(2);
    })

    it("should filter meshes using search input", async () => {
        const getMeshes = vi.spyOn(meshesApi, 'getMeshes').mockResolvedValue(initialMeshes);

        const user = userEvent.setup();

        renderAccountMeshView();

        const searchInput = await screen.findByPlaceholderText("Szukaj po nazwie lub opisie");
        await user.type(searchInput,"Tarnow - Moscice");

        await waitFor(() => {
            expect(getMeshes).toHaveBeenCalledWith({
                search: "Tarnow - Moscice"
            })
        })

    })
})