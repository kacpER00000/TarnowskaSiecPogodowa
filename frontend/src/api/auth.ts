import { apiRequest, type ApiRequestOptions } from "./client";
import type {
    AuthMessageResponse,
    LoginUserRequest,
    RegisterUserRequest,
} from "./types/auth";
import type { UserDTO } from "./types/users";

const AUTH_BASE_PATH = "/api/auth";

type RequestOptions = Omit<ApiRequestOptions, "method" | "body">;

export function registerUser(
    payload: RegisterUserRequest,
    options?: RequestOptions
): Promise<UserDTO> {
    return apiRequest<UserDTO>(AUTH_BASE_PATH, {
        ...options,
        method: "POST",
        body: payload,
    });
}

export function loginUser(
    payload: LoginUserRequest,
    options?: RequestOptions
): Promise<AuthMessageResponse> {
    return apiRequest<AuthMessageResponse>(`${AUTH_BASE_PATH}/login`, {
        ...options,
        method: "POST",
        body: payload,
    });
}

export function logoutUser(
    options?: RequestOptions
): Promise<AuthMessageResponse> {
    return apiRequest<AuthMessageResponse>(`${AUTH_BASE_PATH}/logout`, {
        ...options,
        method: "DELETE",
    });
}

export const authApi = {
    registerUser,
    loginUser,
    logoutUser,
};
