import type { IUserRepository, UpdateUserDTO } from "../repositories/user/users.repository.js";
import type { IStationRepository } from "../repositories/station/stations.repository.js";
import type { IApiKeyRepository } from "../repositories/api_key/api_keys.repository.js";
import type { IMeshRepository } from "../repositories/mesh/mesh.repository.js";
import type { LoggedUserDTO, RegisterUserRequest, UpdateUserRequest, UserDTO, UserListDTO } from "../types/types.js";
import { format } from "date-fns";
import { compare, genSalt, hash } from "bcryptjs";
import type { JwtPayload } from "jsonwebtoken";

export class UserService {
    private readonly PAGE_SIZE = 10;

    constructor(
        private readonly userRepository: IUserRepository,
        private readonly stationRepository?: IStationRepository,
        private readonly apiKeyRepository?: IApiKeyRepository,
        private readonly meshRepository?: IMeshRepository
    ) {}

    public async addUser(registerRequest: RegisterUserRequest): Promise<UserDTO> {
        try {
            const user = await this.userRepository.create(registerRequest);
            return {
                userId: user.id,
                email: user.email,
                login: user.login,
                birthdate: format(new Date(user.birthdate), "dd-MM-yyyy"),
                role: user.role,
            };
        } catch (error) {
            throw error;
        }
    }

    public async getUserInfo(userId: string, access_token: JwtPayload): Promise<UserDTO> {
        if(userId !== access_token.userId && access_token.role !== 'admin'){
            throw new Error("Brak uprawnień do wyświetlenia tego zasobu.");
        }
        try {
            const user = await this.userRepository.findById(userId);
            return {
                userId: user.id,
                email: user.email,
                login: user.login,
                birthdate: format(new Date(user.birthdate), "dd-MM-yyyy"),
                role: user.role,
            };
        } catch (error) {
            throw error;
        }
    }

    private async deactivateUserResources(userId: string): Promise<void> {
        if (this.apiKeyRepository) {
            const userKeys = await this.apiKeyRepository.findByUserId(userId);
            for (const key of userKeys) {
                if (!key.revokedAt) {
                    await this.apiKeyRepository.delete(userId, key.id);
                }
            }
        }

        if (this.stationRepository) {
            const userStations = await this.stationRepository.findByOwnerId(userId);
            for (const station of userStations) {
                if (station.active) {
                    await this.stationRepository.update(userId, station.id, { active: false });
                }
            }
        }
    }

    public async changeUserActiveStatus(userId: string, access_token: JwtPayload, status: boolean): Promise<void> {
        if(userId !== access_token.userId && access_token.role !== 'admin'){
            throw new Error("Brak uprawnień do edycji tego zasobu.");
        }
        await this.userRepository.findById(userId);
        await this.userRepository.update(userId, { active: status });

        if (!status) {
            await this.deactivateUserResources(userId);
        }
    }

    public async deleteUser(userId: string, access_token: JwtPayload): Promise<boolean> {
        if(userId !== access_token.userId && access_token.role !== 'admin'){
            throw new Error("Brak uprawnień do edycji tego zasobu.");
        }
        await this.userRepository.findById(userId);

        if (this.apiKeyRepository) {
            const userKeys = await this.apiKeyRepository.findByUserId(userId);
            for (const key of userKeys) {
                await this.apiKeyRepository.hardDelete(key.id);
            }
        }

        if (this.stationRepository) {
            const userStations = await this.stationRepository.findByOwnerId(userId);
            for (const station of userStations) {
                await this.stationRepository.update(userId, station.id, {
                    active: false,
                    ownerId: null,
                });
            }
        }

        if (this.meshRepository) {
            const allMeshes = await this.meshRepository.findAll();
            const userMeshes = allMeshes.filter((mesh) => mesh.ownerId === userId);
            for (const mesh of userMeshes) {
                if (this.stationRepository) {
                    const meshStations = await this.stationRepository.findByMeshId(mesh.id);
                    for (const station of meshStations) {
                        await this.stationRepository.update(station.ownerId, station.id, {
                            active: false,
                            meshId: null,
                        });
                        if (this.apiKeyRepository) {
                            const stationKeys = await this.apiKeyRepository.findByStationId(station.id);
                            for (const key of stationKeys) {
                                if (!key.revokedAt) {
                                    await this.apiKeyRepository.delete(key.userId, key.id);
                                }
                            }
                        }
                    }
                }
                await this.meshRepository.delete(userId, mesh.id);
            }
        }

        return await this.userRepository.delete(userId);
    }
    public async updateUserPassword(userId: string, access_token: JwtPayload, updateUserRequest: UpdateUserRequest): Promise<void> {
        if(userId !== access_token.userId && access_token.role !== 'admin'){
            throw new Error("Brak uprawnień do wyświetlenia tego zasobu.");
        }
        const user = await this.userRepository.findById(userId);
        if (!user.active) {
            throw new Error("Nieaktywny użytkownik nie może zaktualizować profilu.");
        }
        const allUsers = await this.userRepository.findAll();

        const updateData: UpdateUserDTO = {};

        if (updateUserRequest.email && updateUserRequest.email !== user.email) {
            const emailTaken = allUsers.some(
                (u) => u.id !== userId && u.email === updateUserRequest.email
            );
            if (emailTaken) {
                throw new Error("Użytkownik z tym adresem e-mail już istnieje.");
            }
            updateData.email = updateUserRequest.email;
        }

        if (updateUserRequest.birthdate) {
            updateData.birthdate = updateUserRequest.birthdate;
        }

        if (updateUserRequest.login) {
            if (user.login === updateUserRequest.login) {
                throw new Error("Nowy login musi różnić się od obecnego.");
            }
            const loginTaken = allUsers.some(
                (u) => u.id !== userId && u.login === updateUserRequest.login
            );
            if (loginTaken) {
                throw new Error("Użytkownik z tym loginem już istnieje.");
            }
            updateData.login = updateUserRequest.login;
        }

        if (updateUserRequest.password) {
            if (await compare(updateUserRequest.password, user.passwordHash)) {
                throw new Error("Nowe hasło musi różnić się od obecnego.");
            }
            const salt = await genSalt(10);
            updateData.passwordHash = await hash(updateUserRequest.password, salt);
        }

        await this.userRepository.update(userId, updateData);
    }

    public async getUserByLoginAndPassword(login: string, password: string): Promise<LoggedUserDTO | null> {
        try {
            const user = await this.userRepository.findByLogin(login);
            if (!user.active) {
                throw new Error("Konto użytkownika jest nieaktywne.");
            }
            const isPasswordValid = await compare(password, user.passwordHash);
            return isPasswordValid
                ? {
                    userId: user.id,
                    login: user.login,
                    email: user.email,
                    birthdate: format(new Date(user.birthdate), "dd-MM-yyyy"),
                    role: user.role
                }
                : null;
        } catch (error) {
            throw error;
        }
    }

    public getUsers = async (loggedUserId: string, page: number, search?: string): Promise<UserListDTO> => {
        const allUsers = await this.userRepository.findAll();
        const normalizedSearch = search?.trim().toLowerCase();
        const filteredUsers = allUsers.filter((user) => {
            if (user.role !== "user" || user.id === loggedUserId) {
                return false;
            }
            if (!normalizedSearch) {
                return true;
            }
            return (
                user.login.toLowerCase().includes(normalizedSearch) ||
                user.email.toLowerCase().includes(normalizedSearch)
            );
        });

        const totalLength = filteredUsers.length;
        const pageCount = Math.ceil(totalLength / this.PAGE_SIZE);
        const skipNumber = (page - 1) * this.PAGE_SIZE;

        const paginatedUsers = [...filteredUsers]
            .reverse()
            .slice(skipNumber, skipNumber + this.PAGE_SIZE);

        const users: UserDTO[] = paginatedUsers.map((user) => ({
            userId: user.id,
            email: user.email,
            login: user.login,
            birthdate: format(new Date(user.birthdate), "dd-MM-yyyy"),
            role: user.role,
        }));

        return {
            users: users,
            page: page,
            pageCount: pageCount,
            last: page >= pageCount
        };
    }
}
