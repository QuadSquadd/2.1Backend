import {
  BadRequestException,
  type ArgumentsHost,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import { describe, expect, it, vi } from 'vitest';
import { AllExceptionsFilter } from '../../src/Filters/AllExceptionsFilter.js';

function run(exception: unknown) {
  const json = vi.fn();
  const status = vi.fn().mockReturnValue({ json });
  const host = {
    switchToHttp: () => ({ getResponse: () => ({ status }) }),
  } as unknown as ArgumentsHost;

  new AllExceptionsFilter().catch(exception, host);

  return { status, json };
}

describe('AllExceptionsFilter', () => {
  it('laat een 404 ongewijzigd door', () => {
    const { status, json } = run(new NotFoundException('Niet gevonden'));
    expect(status).toHaveBeenCalledWith(404);
    expect(json).toHaveBeenCalledWith(
      expect.objectContaining({ message: 'Niet gevonden' }),
    );
  });

  it('laat validatiefouten (400) ongewijzigd door', () => {
    const { status } = run(new BadRequestException(['username is te kort']));
    expect(status).toHaveBeenCalledWith(400);
  });

  it('verbergt de details van een onverwachte fout', () => {
    const { status, json } = run(
      new Error('connect ECONNREFUSED postgresql://user:geheim@db:5432/app'),
    );
    expect(status).toHaveBeenCalledWith(500);
    const body = JSON.stringify(json.mock.calls[0][0]);
    expect(body).not.toContain('geheim');
    expect(body).not.toContain('postgresql');
    expect(body).toContain('Er is een onverwachte fout opgetreden');
  });

  it('verbergt de tekst van een eigen 500-fout', () => {
    const { status, json } = run(
      new InternalServerErrorException('Prisma query mislukt: SELECT * FROM'),
    );
    expect(status).toHaveBeenCalledWith(500);
    expect(JSON.stringify(json.mock.calls[0][0])).not.toContain('SELECT');
  });

  it('verbergt een niet-Error waarde', () => {
    const { status } = run('geheim token abc');
    expect(status).toHaveBeenCalledWith(500);
  });
});