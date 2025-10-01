import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule, TypeOrmModuleOptions } from '@nestjs/typeorm';
import type { TlsOptions } from 'tls';

import { AppController } from './app.controller';
import { AppService } from './app.service';

import { ScheduleModule } from '@nestjs/schedule';
import { CatalogsModule } from './catalogs/catalogs.module';
import { CoreModule } from './core/core.module';
import { ReportsModule } from './reports/reports.module';
import { TransactionsModule } from './transactions/transactions.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),

    CoreModule,
    TransactionsModule,
    CatalogsModule,
    ReportsModule,

    ScheduleModule.forRoot(),

    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService): TypeOrmModuleOptions => {
        const url = (config.get<string>('DB_URL_POOLER') ?? '').trim();

        // Oculta la password en logs

        console.log('[DB URL CONFIG - POOLER]', url.replace(/(\/\/[^:]+:)[^@]+@/, '$1*****@'));

        // SSL laxo para entornos con certificados autofirmados
        const ssl: TlsOptions = { rejectUnauthorized: false };

        return {
          type: 'postgres',
          url,
          // Asegura descubrimiento de TODAS las entidades (ts y js)
          entities: [__dirname + '/**/*.entity{.ts,.js}'],
          synchronize: (config.get<string>('DB_SYNCHRONIZE') ?? 'true') === 'true',
          ssl,
          extra: {
            ssl,
            connectionTimeoutMillis: 20000,
            query_timeout: 20000,
            statement_timeout: 0,
            idle_in_transaction_session_timeout: 0,
          },
        };
      },
    }),
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
