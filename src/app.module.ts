import { Module } from '@nestjs/common';
import { LiteratureModule } from './Modules/Literature/Literature.module.js';
import { DbModule } from './Db.module.js';
import { AuthModule } from './Modules/Auth/Auth.module.js';
import { ReadingProfileModule } from './Modules/ReadingProfile/ReadingProfile.module.js';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { StudentModule } from './Modules/Student/Student.module.js';
import { TeacherModule } from './Modules/Teacher/Teacher.module.js';
import { APP_GUARD, APP_INTERCEPTOR } from '@nestjs/core';
import { AuthGuard } from './Modules/Auth/Guards/Auth.Guard.js';
import { MongooseModule } from '@nestjs/mongoose';
import { ReadingListModule } from './Modules/ReadingList/ReadingList.module.js';
import { dbTlsEnabled } from './Database/dbTls.js';
import { AuditInterceptor } from './Audit/Audit.interceptor.js';
import { RecommendationModule } from './Modules/Recommendation/Recommendation.module.js';

@Module({
  imports: [
    LiteratureModule,
    AuthModule,
    ReadingProfileModule,
    StudentModule,
    TeacherModule,
    ReadingListModule,
    RecommendationModule,
    DbModule,
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    MongooseModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => {
        const uri = configService.getOrThrow<string>('MONGO_DATABASE_URL');
        if (!dbTlsEnabled(configService)) return { uri };
        return {
          uri,
          tls: true,
          tlsAllowInvalidCertificates: false,
          tlsAllowInvalidHostnames: false,
        };
      },
    }),
  ],
  providers: [
    {
      provide: APP_GUARD,
      useClass: AuthGuard,
    },
    {
      provide: APP_INTERCEPTOR,
      useClass: AuditInterceptor,
    },
  ],
})
export class AppModule {}