import {
  type ArgumentsHost,
  Catch,
  type ExceptionFilter,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import type { Response } from 'express';

@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  private readonly logger = new Logger(AllExceptionsFilter.name);

  catch(exception: unknown, host: ArgumentsHost): void {
    const response = host.switchToHttp().getResponse<Response>();

    // Bewuste fouten van de app (400, 401, 403, 404, 409, ...) blijven zoals ze waren.
    if (
      exception instanceof HttpException &&
      exception.getStatus() < HttpStatus.INTERNAL_SERVER_ERROR
    ) {
      response.status(exception.getStatus()).json(exception.getResponse());
      return;
    }

    // Alles wat een serverfout is: alleen de soort fout loggen, nooit de details.
    const name = exception instanceof Error ? exception.name : 'UnknownError';
    this.logger.error(`Onverwachte fout: ${name}`);

    response.status(HttpStatus.INTERNAL_SERVER_ERROR).json({
      statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
      message: 'Er is een onverwachte fout opgetreden',
    });
  }
}