import { Module } from '@nestjs/common';
import { ExcelModule } from './excel/excel.module';
import { ReportsController } from './summary/summary.controller';
import { SummaryService } from './summary/summary.service';

@Module({
  imports: [ExcelModule],
  controllers: [ReportsController],
  providers: [SummaryService],
})
export class ReportsModule {}
