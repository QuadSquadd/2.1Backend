import { ForbiddenException, type ExecutionContext } from '@nestjs/common';
import { describe, expect, it, vi } from 'vitest';
import type { AuthenticatedRequest } from '../../../src/Modules/Auth/Guards/AuthenticatedRequest.js';
import { StudentAccessGuard } from '../../../src/Modules/Auth/Guards/StudentAccess.Guard.js';
import type { IStudentRepository } from '../../../src/Modules/Student/Repo/IStudent.repository.js';

const studentId = '00000000-0000-4000-8000-000000000001';
const studentBId = '00000000-0000-4000-8000-000000000002';
const teacherAId = '00000000-0000-4000-8000-000000000003';
const teacherBId = '00000000-0000-4000-8000-000000000004';

function createContext(
  user: AuthenticatedRequest['user'],
  requestedStudentId: string | null = studentId,
): ExecutionContext {
  const request = {
    params:
      requestedStudentId === null ? {} : { studentId: requestedStudentId },
    user,
  } as AuthenticatedRequest;

  return {
    switchToHttp: () => ({
      getRequest: () => request,
    }),
  } as ExecutionContext;
}

function createRepository() {
  const repository: IStudentRepository = {
    setTeacher: vi.fn<IStudentRepository['setTeacher']>(),
    getMyStudents: vi.fn<IStudentRepository['getMyStudents']>(),
    getStudentWithTeacher: vi.fn<IStudentRepository['getStudentWithTeacher']>(),
    getAllStudents: vi.fn<IStudentRepository['getAllStudents']>(),
  };

  return repository;
}

describe('TC-08 StudentAccessGuard', () => {
  it('geeft de eigenaar toegang zonder de repository te raadplegen', async () => {
    const repository = createRepository();
    const guard = new StudentAccessGuard(repository);

    await expect(
      guard.canActivate(
        createContext({
          sub: 'user-student-a',
          username: 'student-a',
          role: 'STUDENT',
          studentId,
          teacherId: null,
        }),
      ),
    ).resolves.toBe(true);
  });

  it('geeft een gekoppelde docent toegang', async () => {
    const repository = createRepository();
    vi.mocked(repository.getStudentWithTeacher).mockResolvedValue(true);
    const guard = new StudentAccessGuard(repository);

    await expect(
      guard.canActivate(
        createContext({
          sub: 'user-teacher-a',
          username: 'teacher-a',
          role: 'TEACHER',
          studentId: null,
          teacherId: teacherAId,
        }),
      ),
    ).resolves.toBe(true);

    expect(repository.getStudentWithTeacher).toHaveBeenCalledWith(
      studentId,
      teacherAId,
    );
  });

  it('geeft een admin toegang zonder de repository te raadplegen', async () => {
    const repository = createRepository();
    const guard = new StudentAccessGuard(repository);

    await expect(
      guard.canActivate(
        createContext({
          sub: 'user-admin',
          username: 'admin',
          role: 'ADMIN',
          studentId: null,
          teacherId: null,
        }),
      ),
    ).resolves.toBe(true);
  });

  it('TC-08 weigert een andere student', async () => {
    const repository = createRepository();
    const guard = new StudentAccessGuard(repository);

    await expect(
      guard.canActivate(
        createContext({
          sub: 'user-student-b',
          username: 'student-b',
          role: 'STUDENT',
          studentId: studentBId,
          teacherId: null,
        }),
      ),
    ).rejects.toBeInstanceOf(ForbiddenException);
  });

  it('weigert een niet-gekoppelde docent', async () => {
    const repository = createRepository();
    vi.mocked(repository.getStudentWithTeacher).mockResolvedValue(false);
    const guard = new StudentAccessGuard(repository);

    await expect(
      guard.canActivate(
        createContext({
          sub: 'user-teacher-b',
          username: 'teacher-b',
          role: 'TEACHER',
          studentId: null,
          teacherId: teacherBId,
        }),
      ),
    ).rejects.toBeInstanceOf(ForbiddenException);

    expect(repository.getStudentWithTeacher).toHaveBeenCalledWith(
      studentId,
      teacherBId,
    );
  });

  it('weigert toegang als het studentId ontbreekt', async () => {
    const repository = createRepository();
    const guard = new StudentAccessGuard(repository);

    await expect(
      guard.canActivate(
        createContext(
          {
            sub: 'user-student-a',
            username: 'student-a',
            role: 'STUDENT',
            studentId,
            teacherId: null,
          },
          null,
        ),
      ),
    ).rejects.toBeInstanceOf(ForbiddenException);
  });
});
