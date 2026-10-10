import { Injectable } from '@nestjs/common';
import type {
  CreateUserResult,
  IAuthRepository,
  LoginResult,
} from './IAuth.repository.js';
import { PrismaService } from '../../../Database/Prisma/prisma.service.js';
import type { CreateStudentUserModel } from '../Models/User.model.js';
import { Prisma } from '../../../Database/Prisma/Generated/client.js';

@Injectable()
export class PostAuthRepository implements IAuthRepository {
  constructor(private readonly prisma: PrismaService) {}

  async createUser(userData: CreateStudentUserModel): Promise<CreateUserResult> {
    try {
      const createdAccount = await this.prisma.$transaction(async (tx) => {
        const createdUser = await tx.user.create({
          data: {
            username: userData.username.toLowerCase(),
            passwordHash: userData.passwordHash,
            role: 'STUDENT',
          },
          select: {
            id: true,
            username: true,
            role: true,
          },
        });

        const createdStudent = await tx.student.create({
          data: {
            name: userData.name,
            userId: createdUser.id,
          },
          select: {
            id: true,
          },
        });

        return {
          id: createdUser.id,
          username: createdUser.username,
          passwordHash: userData.passwordHash,
          role: createdUser.role,
          studentId: createdStudent.id,
          teacherId: null,
        };
      });

      return { status: 'created', user: createdAccount };
    } catch (error: unknown) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2002'
      ) {
        return { status: 'username-taken' };
      }

      throw error;
    }
  }

  async login(username: string): Promise<LoginResult> {
    try {
      const user = await this.prisma.user.findUniqueOrThrow({
        where: {
          username: username.toLowerCase(),
        },
        select: {
          id: true,
          username: true,
          passwordHash: true,
          role: true,
          student: {
            select: {
              id: true,
            },
          },
          teacher: {
            select: {
              id: true,
            },
          },
        },
      });

      return {
        status: 'authenticated',
        user: {
          id: user.id,
          username: user.username,
          passwordHash: user.passwordHash,
          role: user.role,
          studentId: user.student?.id ?? null,
          teacherId: user.teacher?.id ?? null,
        },
      };
    } catch (error: unknown) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2025'
      ) {
        return { status: 'user-not-found' };
      }

      throw error;
    }
  }

  async deleteUser(userId: string): Promise<void> {
    await this.prisma.$transaction(async (tx) => {
      await tx.student.delete({
        where: { userId },
      });

      await tx.user.delete({
        where: { id: userId },
      });
    });
  }
}
