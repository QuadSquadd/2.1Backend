import type { Teacher } from '../Models/Teacher.js';
import type { CreateTeacherDto } from '../Models/DTO/CreateTeacherDto.js';

export const TEACHER_REPO = Symbol('TEACHER_REPOSITORY');

export type CreateTeacherResult =
  { status: 'created'; teacher: Teacher } | { status: 'username-taken' };

export interface ITeacherRepository {
  getTeachers(): Promise<Teacher[]>;
  createTeacher(dto: CreateTeacherDto): Promise<CreateTeacherResult>;
  getTeacherForStudent(userId: string): Promise<Teacher | null>;
}
