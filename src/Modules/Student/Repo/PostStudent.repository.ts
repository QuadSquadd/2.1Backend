import { Injectable } from "@nestjs/common";
import type { IStudentRepository, SetTeacherResult } from "./IStudent.repository.js";
import { PrismaService } from "../../../Database/Prisma/prisma.service.js";
import type { SetTeacherDto } from "../Model/DTO/SetTeacherDto.js";
import { Student } from "../Model/Student.js";
import { Prisma } from "../../../Database/Prisma/Generated/client.js";

@Injectable()
export class PostStudentRepository implements IStudentRepository {
    constructor(private readonly prisma: PrismaService) { }
    getAllStudents(): Promise<Student[]> {
        return this.prisma.student.findMany({
            select: { id: true, name: true }
        });
    }

    async setTeacher(dto: SetTeacherDto): Promise<SetTeacherResult> {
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

    async getMyStudents(teacherId: string): Promise<Student[]> {
        return await this.prisma.student.findMany({
            select: { id: true, name: true },
            where: { teacherId: teacherId }
        })
    }

    async getStudentWithTeacher(studentId: string, teacherId: string): Promise<boolean> {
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