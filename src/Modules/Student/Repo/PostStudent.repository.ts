import { Injectable } from '@nestjs/common';
import type {
  IStudentRepository,
  SetTeacherResult,
} from './IStudent.repository.js';
import { PrismaService } from '../../../Database/Prisma/prisma.service.js';
import type {
  SetStudentTeacherModel,
  StudentModel,
} from '../Model/Student.model.js';
import { Prisma } from '../../../Database/Prisma/Generated/client.js';

@Injectable()
export class PostStudentRepository implements IStudentRepository {
  constructor(private readonly prisma: PrismaService) {}
  async getAllStudents(): Promise<StudentModel[]> {
    const students = await this.prisma.student.findMany({
      select: { id: true, name: true },
    });
    return students.map(({ id, name }) => ({ id, name }));
  }

  async setTeacher(dto: SetStudentTeacherModel): Promise<SetTeacherResult> {
    try {
      const student = await this.prisma.student.update({
        where: { userId: dto.userId },
        data: { teacherId: dto.teacherId },
      });

      return { status: 'assigned', studentId: student.id };
    } catch (error: unknown) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2025'
      ) {
        return { status: 'student-not-found' };
      }

      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2003'
      ) {
        return { status: 'teacher-not-found' };
      }

      throw error;
    }
  }

  async getMyStudents(teacherId: string): Promise<StudentModel[]> {
    const students = await this.prisma.student.findMany({
      select: { id: true, name: true },
      where: { teacherId: teacherId },
    });
    return students.map(({ id, name }) => ({ id, name }));
  }

  async getStudentWithTeacher(
    studentId: string,
    teacherId: string,
  ): Promise<boolean> {
    const student = await this.prisma.student.findFirst({
      where: {
        id: studentId,
        teacherId: teacherId,
      },
      select: { id: true },
    });

    if (student) {
      return true;
    }
    return false;
  }
}
