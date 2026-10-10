import type {
  CreateTeacherModel,
  TeacherModel,
} from '../Models/Teacher.model.js';

export const TEACHER_REPO = Symbol('TEACHER_REPOSITORY');

export type CreateTeacherResult =
  { status: 'created'; teacher: TeacherModel } | { status: 'username-taken' };

export interface ITeacherRepository {
  getTeachers(): Promise<TeacherModel[]>;
  createTeacher(teacher: CreateTeacherModel): Promise<CreateTeacherResult>;
  getTeacherForStudent(userId: string): Promise<TeacherModel | null>;
}
