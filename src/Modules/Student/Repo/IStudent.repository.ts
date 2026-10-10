import type {
  SetStudentTeacherModel,
  StudentModel,
} from '../Model/Student.model.js';

export const STUDENT_REPO = Symbol('STUDENT_REPOSITORY');

export type SetTeacherResult =
  | { status: 'assigned'; studentId: string }
  | { status: 'student-not-found' }
  | { status: 'teacher-not-found' };

export interface IStudentRepository {
  setTeacher(dto: SetStudentTeacherModel): Promise<SetTeacherResult>;
  getMyStudents(teacherId: string): Promise<StudentModel[]>;
  getStudentWithTeacher(studentId: string, teacherId: string): Promise<boolean>;
  getAllStudents(): Promise<StudentModel[]>;
}
