import { Injectable } from '@nestjs/common';
import type {
  CreateTeacherResult,
  ITeacherRepository,
} from './ITeacher.repository.js';
import { PrismaService } from '../../../Database/Prisma/prisma.service.js';
import type {
  CreateTeacherModel,
  TeacherModel,
} from '../Models/Teacher.model.js';
import { Prisma } from '../../../Database/Prisma/Generated/client.js';

@Injectable()
export class PostTeacherRepository implements ITeacherRepository {
  constructor(private readonly prisma: PrismaService) {}

  async getTeachers(): Promise<TeacherModel[]> {
    const teachers = await this.prisma.teacher.findMany({
      select: {
        id: true,
        name: true,
      },
    });
    return teachers.map(({ id, name }) => ({ id, name }));
  }

  async getTeacherForStudent(studentId: string): Promise<TeacherModel | null> {
    const student = await this.prisma.student.findUnique({
      where: {
        id: studentId,
      },
      select: {
        teacher: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    });
    return student?.teacher
      ? { id: student.teacher.id, name: student.teacher.name }
      : null;
  }

  async createTeacher(
    teacherData: CreateTeacherModel,
  ): Promise<CreateTeacherResult> {
    try {
      const createdTeacher = await this.prisma.$transaction(async (tx) => {
        const user = await tx.user.create({
          data: {
            username: teacherData.username.toLowerCase(),
            passwordHash: teacherData.passwordHash,
            role: 'TEACHER',
          },
          select: { id: true },
        });

        return await tx.teacher.create({
          data: {
            name: teacherData.name,
            userId: user.id,
          },
          select: {
            id: true,
            name: true,
          },
        });
      });

      return { status: 'created', teacher: createdTeacher };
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
}
