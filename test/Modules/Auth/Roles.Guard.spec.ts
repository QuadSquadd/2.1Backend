import {
  ExecutionContext,
  ForbiddenException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { beforeEach, describe, expect, it } from 'vitest';
import type { AuthenticatedRequest } from '../../../src/Modules/Auth/Guards/AuthenticatedRequest.js';
import { Roles } from '../../../src/Modules/Auth/Guards/Decorators/Roles.Decorator.js';
import { RolesGuard } from '../../../src/Modules/Auth/Guards/Roles.Guard.js';

class RoleRestrictedRoutes {
  @Roles('STUDENT')
  studentRoute(): void {}

  @Roles('TEACHER')
  teacherRoute(): void {}
}

type TestRequest = {
  user: AuthenticatedRequest['user'];
};

function createContext(
  role: string,
  handler: () => void,
): ExecutionContext {
  const request: TestRequest = {
    user: {
      sub: 'test-user',
      username: 'test-user',
      role,
      studentId: null,
      teacherId: null,
    },
  };

  return {
    getHandler: () => handler,
    getClass: () => RoleRestrictedRoutes,
    switchToHttp: () => ({
      getRequest: () => request,
    }),
  } as unknown as ExecutionContext;
}

describe('TC-10 RolesGuard', () => {
  let guard: RolesGuard;

  beforeEach(() => {
    guard = new RolesGuard(new Reflector());
  });

  it('geeft toegang aan studenten en docenten voor hun eigen rolroutes', () => {
    const routes = new RoleRestrictedRoutes();

    expect(
      guard.canActivate(
        createContext('STUDENT', routes.studentRoute),
      ),
    ).toBe(true);
    expect(
      guard.canActivate(
        createContext('TEACHER', routes.teacherRoute),
      ),
    ).toBe(true);
  });

  it.each([
    ['STUDENT', 'TEACHER'],
    ['TEACHER', 'STUDENT'],
  ])('weigert een %s-token op een route voor %s', (actualRole, requiredRole) => {
    const routes = new RoleRestrictedRoutes();
    const handler =
      requiredRole === 'STUDENT' ? routes.studentRoute : routes.teacherRoute;

    expect(() =>
      guard.canActivate(createContext(actualRole, handler)),
    ).toThrow(ForbiddenException);
  });
});
