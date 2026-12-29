import {
  type CallHandler,
  type ExecutionContext,
  Logger,
  UnauthorizedException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { lastValueFrom, of, throwError } from 'rxjs';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { AuditInterceptor } from '../../src/Audit/Audit.interceptor.js';

function context(request: object): ExecutionContext {
  return {
    getHandler: () => () => undefined,
    switchToHttp: () => ({
      getRequest: () => request,
      getResponse: () => ({ statusCode: 200 }),
    }),
  } as unknown as ExecutionContext;
}

function setup(action: string | undefined) {
  const reflector = {
    get: vi.fn().mockReturnValue(action),
  } as unknown as Reflector;
  return new AuditInterceptor(reflector);
}

describe('AuditInterceptor', () => {
  afterEach(() => vi.restoreAllMocks());

  it('logt een geslaagde actie met de gebruiker en het doel', async () => {
    const log = vi.spyOn(Logger.prototype, 'log').mockImplementation(() => {});
    const request = {
      user: { sub: 'user-1', role: 'TEACHER' },
      params: { studentId: 'student-1' },
    };
    const next: CallHandler = { handle: () => of('ok') };

    await lastValueFrom(
      setup('READING_PROFILE_VIEWED').intercept(context(request), next),
    );

    const entry = JSON.parse(log.mock.calls[0][0] as string);
    expect(entry).toMatchObject({
      event: 'READING_PROFILE_VIEWED',
      outcome: 'SUCCESS',
      actorId: 'user-1',
      actorRole: 'TEACHER',
      targetId: 'student-1',
    });
  });

  it('logt een mislukte aanmelding zonder wachtwoord', async () => {
    const warn = vi
      .spyOn(Logger.prototype, 'warn')
      .mockImplementation(() => {});
    const request = { body: { username: 'jan', password: 'geheim123' } };
    const next: CallHandler = {
      handle: () => throwError(() => new UnauthorizedException()),
    };

    await expect(
      lastValueFrom(setup('LOGIN').intercept(context(request), next)),
    ).rejects.toBeInstanceOf(UnauthorizedException);

    const line = warn.mock.calls[0][0] as string;
    expect(JSON.parse(line)).toMatchObject({
      event: 'LOGIN',
      outcome: 'FAILURE',
      status: 401,
      username: 'jan',
    });
    expect(line).not.toContain('geheim123');
  });

  it('logt niets bij een endpoint zonder @Audit', async () => {
    const log = vi.spyOn(Logger.prototype, 'log').mockImplementation(() => {});
    const warn = vi
      .spyOn(Logger.prototype, 'warn')
      .mockImplementation(() => {});
    const next: CallHandler = { handle: () => of('ok') };

    await lastValueFrom(setup(undefined).intercept(context({}), next));

    expect(log).not.toHaveBeenCalled();
    expect(warn).not.toHaveBeenCalled();
  });
});