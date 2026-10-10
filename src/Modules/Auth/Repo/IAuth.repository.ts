import type {
  CreateStudentUserModel,
  UserModel,
} from '../Models/User.model.js';

export const AUTH_REPO = Symbol('AUTH_REPOSITORY');

export type CreateUserResult =
  { status: 'created'; user: UserModel } | { status: 'username-taken' };

export type LoginResult =
  | { status: 'authenticated'; user: UserModel }
  | { status: 'user-not-found' };

export interface IAuthRepository {
  createUser(user: CreateStudentUserModel): Promise<CreateUserResult>;

  login(username: string): Promise<LoginResult>;

  deleteUser(userId: string): Promise<void>;
}
