import { UserDto } from "../Models/DTO/UserDto.js";
import type { LoginResponse } from "../Models/Response/LoginResponse.js";
import type { RegisterResponse } from "../Models/Response/RegisterResponse.js";

export const AUTH_REPO = Symbol('AUTH_REPOSITORY');

export type CreateUserResult =
    | { status: 'created'; user: RegisterResponse }
    | { status: 'username-taken' };

export type LoginResult =
    | { status: 'authenticated'; user: LoginResponse }
    | { status: 'user-not-found' };

export interface IAuthRepository {

    createUser(dto: UserDto): Promise<CreateUserResult>;

    login(username: string): Promise<LoginResult>;

    deleteUser(userId: string): Promise<void>;
}