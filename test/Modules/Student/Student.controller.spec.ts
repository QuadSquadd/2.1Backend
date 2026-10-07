import { APP_GUARD } from '@nestjs/core';
import { Test } from '@nestjs/testing';
import { JwtModule } from '@nestjs/jwt';
import type { INestApplication } from '@nestjs/common';
import bcrypt from 'bcrypt';
import request from 'supertest';
import { beforeAll, afterAll, describe, expect, it, vi } from 'vitest';
import { AuthController } from '../../../src/Modules/Auth/Auth.controller.js';
import { AuthGuard } from '../../../src/Modules/Auth/Guards/Auth.Guard.js';
import type { IAuthRepository, LoginResult } from '../../../src/Modules/Auth/Repo/IAuth.repository.js';
import { AUTH_REPO } from '../../../src/Modules/Auth/Repo/IAuth.repository.js';
import type { LoginResponse } from '../../../src/Modules/Auth/Models/Response/LoginResponse.js';
import { AuthService } from '../../../src/Modules/Auth/Auth.service.js';
import { READINGLIST_REPO } from '../../../src/Modules/ReadingList/Repo/IReadingList.repository.js';
import { RolesGuard } from '../../../src/Modules/Auth/Guards/Roles.Guard.js';
import { StudentController } from '../../../src/Modules/Student/Student.controller.js';
import { StudentService } from '../../../src/Modules/Student/Student.service.js';
import type { IStudentRepository } from '../../../src/Modules/Student/Repo/IStudent.repository.js';
import { STUDENT_REPO } from '../../../src/Modules/Student/Repo/IStudent.repository.js';

const fixture = {
  studentId: '00000000-0000-4000-8000-000000000001',
  studentUserId: '00000000-0000-4000-8000-000000000011',
  studentUsername: 'tc09.student',
  teacherId: '00000000-0000-4000-8000-000000000002',
  teacherUserId: '00000000-0000-4000-8000-000000000012',
  teacherUsername: 'tc09.teacher',
  missingTeacherId: '00000000-0000-4000-8000-000000000009',
  studentName: 'TC-09 Teststudent',
  teacherName: 'TC-09 Testdocent',
  password: 'Tc09TestPass!',
};

type MockStudent = {
  id: string;
  name: string;
  userId: string;
  teacherId: string | null;
};

const passwordHash = await bcrypt.hash(fixture.password, 4);
const users = new Map<string, LoginResponse>([
  [
    fixture.studentUsername,
    {
      id: fixture.studentUserId,
      username: fixture.studentUsername,
      passwordHash,
      role: 'STUDENT',
      studentId: fixture.studentId,
      teacherId: null,
    },
  ],
  [
    fixture.teacherUsername,
    {
      id: fixture.teacherUserId,
      username: fixture.teacherUsername,
      passwordHash,
      role: 'TEACHER',
      studentId: null,
      teacherId: fixture.teacherId,
    },
  ],
]);

let students: Map<string, MockStudent>;
let app: INestApplication;
let studentRepository: IStudentRepository;

function createStudentRepository(): IStudentRepository {
  return {
    setTeacher: vi.fn<IStudentRepository['setTeacher']>(async (dto) => {
      const student = [...students.values()].find(
        (candidate) => candidate.userId === dto.userId,
      );
      if (!student) return { status: 'student-not-found' };
      if (dto.teacherId !== fixture.teacherId) {
        return { status: 'teacher-not-found' };
      }

      student.teacherId = dto.teacherId;
      return { status: 'assigned', studentId: student.id };
    }),
    getMyStudents: vi.fn(async (teacherId) =>
      [...students.values()]
        .filter((student) => student.teacherId === teacherId)
        .map(({ id, name }) => ({ id, name })),
    ),
    getStudentWithTeacher: vi.fn(async (studentId, teacherId) =>
      [...students.values()].some(
        (student) =>
          student.id === studentId && student.teacherId === teacherId,
      ),
    ),
    getAllStudents: vi.fn(async () =>
      [...students.values()].map(({ id, name }) => ({ id, name })),
    ),
  };
}

describe('TC-09 — Student koppelt zichzelf aan een docent test', () => {
  beforeAll(async () => {
    students = new Map([
      [
        fixture.studentId,
        {
          id: fixture.studentId,
          name: fixture.studentName,
          userId: fixture.studentUserId,
          teacherId: null,
        },
      ],
    ]);
    studentRepository = createStudentRepository();

    const authRepository: IAuthRepository = {
      createUser: vi.fn<IAuthRepository['createUser']>(),
      login: vi.fn(
        async (username): Promise<LoginResult> => {
          const user = users.get(username);
          return user
            ? { status: 'authenticated', user }
            : { status: 'user-not-found' };
        },
      ),
      deleteUser: vi.fn<IAuthRepository['deleteUser']>(),
    };

    const moduleRef = await Test.createTestingModule({
      imports: [JwtModule.register({ secret: 'tc09-test-secret' })],
      controllers: [AuthController, StudentController],
      providers: [
        AuthService,
        StudentService,
        RolesGuard,
        { provide: APP_GUARD, useClass: AuthGuard },
        { provide: AUTH_REPO, useValue: authRepository },
        { provide: STUDENT_REPO, useValue: studentRepository },
        {
          provide: READINGLIST_REPO,
          useValue: { createReadingList: vi.fn() },
        },
      ],
    }).compile();

    app = moduleRef.createNestApplication();
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('koppelt een student, toont die bij de docent en geeft fouten voor ongeldige IDs', async () => {
    const studentLogin = await request(app.getHttpServer())
      .post('/auth/login')
      .send({
        username: fixture.studentUsername,
        password: fixture.password,
      })
      .expect(200);
    const studentToken = studentLogin.body.access_token as string;

    const teacherLogin = await request(app.getHttpServer())
      .post('/auth/login')
      .send({
        username: fixture.teacherUsername,
        password: fixture.password,
      })
      .expect(200);
    const teacherToken = teacherLogin.body.access_token as string;

    const assignment = await request(app.getHttpServer())
      .post(`/student/setteacher/${fixture.teacherId}`)
      .set('Authorization', `Bearer ${studentToken}`)
      .expect(201);
    expect(assignment.body).toEqual({ studentId: fixture.studentId });

    const teacherStudents = await request(app.getHttpServer())
      .get('/student/my-students')
      .set('Authorization', `Bearer ${teacherToken}`)
      .expect(200);
    expect(teacherStudents.body).toContainEqual({
      id: fixture.studentId,
      name: fixture.studentName,
    });

    await request(app.getHttpServer())
      .post('/student/setteacher/not-a-uuid')
      .set('Authorization', `Bearer ${studentToken}`)
      .expect(400);
    expect(studentRepository.setTeacher).toHaveBeenCalledTimes(1);

    const missingTeacher = await request(app.getHttpServer())
      .post(`/student/setteacher/${fixture.missingTeacherId}`)
      .set('Authorization', `Bearer ${studentToken}`)
      .expect(404);
    expect(missingTeacher.body.message).toBe('Leraar niet gevonden');
  });
});
