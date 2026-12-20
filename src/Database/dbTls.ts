import type { ConfigService } from '@nestjs/config';

export function dbTlsEnabled(config: ConfigService): boolean {
  const disabled = config.get<string>('DB_TLS_DISABLED') === 'true';
  if (disabled && config.get<string>('NODE_ENV') === 'production') {
    throw new Error('DB_TLS_DISABLED is niet toegestaan in productie');
  }
  return !disabled;
}