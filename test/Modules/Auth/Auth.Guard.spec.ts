import { ExecutionContext, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Reflector } from '@nestjs/core';
import { beforeEach, describe, expect, it } from 'vitest';
import type { AuthenticatedRequest } from '../../../src/Modules/Auth/Guards/AuthenticatedRequest.js';
import { AuthGuard } from '../../../src/Modules/Auth/Guards/Auth.Guard.js';

const secret = 'tc10-unit-test-secret';
const studentId = '00000000-0000-4000-8000-000000000001';
const teacherId = '00000000-0000-4000-8000-000000000002';

type TestRequest = {
  headers: { authorization?: string };
  user?: AuthenticatedRequest['user'];
};

class ProtectedRoute {}

function createContext(request: TestRequest): ExecutionContext {
  return {
    getHandler: () => ProtectedRoute,
    getClass: () => ProtectedRoute,
    switchToHttp: () => ({
      getRequest: () => request,
    }),
  } as unknown as ExecutionContext;
}

describe('TC-10 AuthGuard', () => {
  let jwtService: JwtService;
  let guard: AuthGuard;

  beforeEach(() => {
    jwtService = new JwtService({ secret });
    guard = new AuthGuard(jwtService, new Reflector());
  });

  it('weigert toegang zonder token', async () => {
    const request: TestRequest = { headers: {} };

    await expect(
      guard.canActivate(createContext(request)),
    ).rejects.toBeInstanceOf(UnauthorizedException);
    expect(request.user).toBeUndefined();
  });

  it('weigert toegang met een ongeldig token zonder tokengegevens terug te geven', async () => {
    const request: TestRequest = {
      headers: { authorization: 'Bearer geen-geldig-token' },
    };

    await expect(
      guard.canActivate(createContext(request)),
    ).rejects.toBeInstanceOf(UnauthorizedException);
    expect(request.user).toBeUndefined();
  });

  it('weigert toegang met een verlopen token zonder tokengegevens terug te geven', async () => {
    const expiredToken = await jwtService.signAsync(
      { sub: 'student-user', role: 'STUDENT', studentId },
      { expiresIn: -1 },
    );
    const request: TestRequest = {
      headers: { authorization: `Bearer ${expiredToken}` },
    };

    await expect(
      guard.canActivate(createContext(request)),
    ).rejects.toBeInstanceOf(UnauthorizedException);
    expect(request.user).toBeUndefined();
  });

  it.each([
    {
      role: 'STUDENT',
      studentId,
      teacherId: null,
    },
    {
      role: 'TEACHER',
      studentId: null,
      teacherId,
    },
  ])(
    'accepteert een geldig $role-token en bewaart de claims op het request',
    async (claims) => {
      const payload = {
        sub: `${claims.role.toLowerCase()}-user`,
        username: `${claims.role.toLowerCase()}-test`,
        ...claims,
      };
      const token = await jwtService.signAsync(payload);
      const request: TestRequest = {
        headers: { authorization: `Bearer ${token}` },
      };

      await expect(guard.canActivate(createContext(request))).resolves.toBe(
        true,
      );
      expect(request.user).toMatchObject(payload);
    },
  );
});
