export interface UserDTO {
    userId: string;
    email: string;
    login: string;
    birthdate: string;
    role: string;
    active: boolean;
}

export interface UserListDTO {
    users: UserDTO[];
    page: number;
    pageCount: number;
    last: boolean;
}

export interface GetUsersParams {
    page?: number;
    search?: string;
}

export interface UpdateUserRequest {
    email?: string;
    login?: string;
    password?: string;
    birthdate?: string | Date;
}

export interface ChangeUserActiveStatusRequest {
    active: boolean;
}

export interface ChangeUserActiveStatusResponse {
    message: string;
    active: boolean;
}
