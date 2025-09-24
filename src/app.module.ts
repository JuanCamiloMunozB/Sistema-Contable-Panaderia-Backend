import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { CatalogsModule } from './catalogs/catalogs.module';
import { CoreModule } from './core/core.module';
import { ReportsModule } from './reports/reports.module';
import { TransactionsModule } from './transactions/transactions.module';

@Module({
  imports: [CoreModule, TransactionsModule, CatalogsModule, ReportsModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
