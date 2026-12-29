import {
  type CallHandler,
  type ExecutionContext,
  HttpException,
  Injectable,
  Logger,
  type NestInterceptor,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { type Observable, catchError, tap, throwError } from 'rxjs';
import { AUDIT_KEY } from './Audit.decorator.js';

type AuditRequest = {
  user?: { sub?: string; role?: string };
  params?: Record<string, unknown>;
  body?: { username?: unknown };
};

@Injectable()
export class AuditInterceptor implements NestInterceptor {
  private readonly logger = new Logger('AUDIT');

  constructor(private readonly reflector: Reflector) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    const action = this.reflector.get<string | undefined>(
      AUDIT_KEY,
      context.getHandler(),
    );

    if (!action) {
      return next.handle();
    }

    const request = context.switchToHttp().getRequest<AuditRequest>();

    return next.handle().pipe(
      tap(() => {
        const status =
          context.switchToHttp().getResponse<{ statusCode?: number }>()
            .statusCode ?? 200;
        this.write(action, 'SUCCESS', status, request);
      }),
      catchError((error: unknown) => {
        const status = error instanceof HttpException ? error.getStatus() : 500;
        this.write(action, 'FAILURE', status, request);
        return throwError(() => error);
      }),
    );
  }

  private write(
    action: string,
    outcome: 'SUCCESS' | 'FAILURE',
    status: number,
    request: AuditRequest,
  ): void {
    // Alleen vaste velden loggen. Nooit het wachtwoord of de rest van de body.
    const entry = {
      event: action,
      outcome,
      status,
      actorId: request.user?.sub,
      actorRole: request.user?.role,
      targetId: request.params?.studentId ?? request.params?.teacherId,
      username:
        typeof request.body?.username === 'string'
          ? request.body.username.slice(0, 50)
          : undefined,
    };

    const line = JSON.stringify(entry);

    if (outcome === 'SUCCESS') {
      this.logger.log(line);
    } else {
      this.logger.warn(line);
    }
  }
}