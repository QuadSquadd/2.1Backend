import { Injectable, OnModuleDestroy } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from './Generated/client.js';
import { dbTlsEnabled } from '../dbTls.js';

@Injectable()
export class PrismaService extends PrismaClient implements OnModuleDestroy {
  constructor(config: ConfigService) {
    const connectionString = config.getOrThrow<string>('POST_DATABASE_URL');

    if (
      dbTlsEnabled(config) &&
      !/sslmode=(verify-full|verify-ca|require)/.test(connectionString)
    ) {
      throw new Error('POST_DATABASE_URL mist sslmode=verify-full (TLS verplicht)');
    }

    super({ adapter: new PrismaPg({ connectionString }) });
  }

  async onModuleDestroy() {
    await this.$disconnect();
  }
}
