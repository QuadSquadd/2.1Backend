export type UserRole = 'TEACHER' | 'STUDENT' | 'ADMIN';

export interface UserModel {
  id: string;
  username: string;
  passwordHash: string;
  role: UserRole;
  studentId: string | null;
  teacherId: string | null;
}

export interface CreateStudentUserModel {
  username: string;
  passwordHash: string;
  name: string;
}
