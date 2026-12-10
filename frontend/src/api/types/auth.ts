export interface RegisterUserRequest {
    email: string;
    login: string;
    password: string;
    birthdate: string | Date;
}

export interface LoginUserRequest {
    login: string;
    password: string;
}

export interface AuthMessageResponse {
    message: string;
}
