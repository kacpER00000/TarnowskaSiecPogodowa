import { apiRequest, type ApiRequestOptions } from "./client";
import type {
    ChangeUserActiveStatusRequest,
    ChangeUserActiveStatusResponse,
    GetUsersParams,
    UpdateUserRequest,
    UserDTO,
    UserListDTO,
} from "./types/users";

const USERS_BASE_PATH = "/api/users";

type RequestOptions = Omit<ApiRequestOptions, "method" | "body">;

export function getUsers(
    params?: GetUsersParams,
    options?: RequestOptions
): Promise<UserListDTO> {
    const query = new URLSearchParams();
    if (params?.page !== undefined) {
        query.set("page", String(params.page));
    }
    if (params?.search) {
        query.set("search", params.search);
    }
    const queryString = query.toString();
    const path = queryString
        ? `${USERS_BASE_PATH}?${queryString}`
        : USERS_BASE_PATH;

    return apiRequest<UserListDTO>(path, {
        ...options,
        method: "GET",
    });
}

export function getUserById(
    id: string,
    options?: RequestOptions
): Promise<UserDTO> {
    return apiRequest<UserDTO>(
        `${USERS_BASE_PATH}/${encodeURIComponent(id)}`,
        {
            ...options,
            method: "GET",
        }
    );
}

export function getLoggedUserInfo(
    options?: RequestOptions
): Promise<UserDTO> {
    return apiRequest<UserDTO>(
        `${USERS_BASE_PATH}/me`,
        {
            ...options,
            method: "GET",
        }
    );
}

export function updateUser(
    id: string,
    payload: UpdateUserRequest,
    options?: RequestOptions
): Promise<UserDTO> {
    return apiRequest<UserDTO>(
        `${USERS_BASE_PATH}/${encodeURIComponent(id)}`,
        {
            ...options,
            method: "PUT",
            body: payload,
        }
    );
}

export function changeUserActiveStatus(
    id: string,
    payload: ChangeUserActiveStatusRequest,
    options?: RequestOptions
): Promise<ChangeUserActiveStatusResponse> {
    return apiRequest<ChangeUserActiveStatusResponse>(
        `${USERS_BASE_PATH}/${encodeURIComponent(id)}/status`,
        {
            ...options,
            method: "PUT",
            body: payload,
        }
    );
}

export function deleteUser(
    id: string,
    options?: RequestOptions
): Promise<void> {
    return apiRequest<void>(
        `${USERS_BASE_PATH}/${encodeURIComponent(id)}`,
        {
            ...options,
            method: "DELETE",
        }
    );
}

export const usersApi = {
    getUsers,
    getUserById,
    updateUser,
    changeUserActiveStatus,
    deleteUser,
    getLoggedUserInfo,
};
