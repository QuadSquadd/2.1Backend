export interface TeacherModel {
  id: string;
  name: string;
}

export interface CreateTeacherModel {
  username: string;
  passwordHash: string;
  name: string;
}
