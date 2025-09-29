import { BadRequestException, Injectable } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { InjectRepository } from '@nestjs/typeorm';
import { isValidDateString } from 'src/common/utils/date.utils';
import { Repository } from 'typeorm';
import { ExpenseService } from '../transactions/expense/expense.service';
import { IncomeService } from '../transactions/income/income.service';
import { DailySummary } from './entities/daily-summary.entity';
import { MonthlyReport } from './types/monthly-report.type';

@Injectable()
export class ReportsService {
  constructor(
    @InjectRepository(DailySummary)
    private dailySummaryRepository: Repository<DailySummary>,
    private readonly incomeService: IncomeService,
    private readonly expenseService: ExpenseService
  ) {}

  /**
   * Gets or creates a daily report for a specific date
   * If the report doesn't exist, it will be automatically generated
   * @param date Date in YYYY-MM-DD format
   * @returns The daily summary with all calculated values
   */
  async getOrCreateDailySummary(date: string): Promise<DailySummary> {
    throw new Error('Not implemented');
  }

  /**
   * Gets monthly consolidated report with income, expenses and profit analysis
   * @param year Year number
   * @param month Month number (1-12)
   * @returns Monthly summary with statistics and charts data
   */
  async getMonthlyReport(year: number, month: number): Promise<MonthlyReport> {
    throw new Error('Not implemented');
  }

  /**
   * Recalculates an existing daily report based on current transaction data
   * Updates the summary when transactions are modified after report creation
   * @param date Date in YYYY-MM-DD format
   * @returns The recalculated daily summary
   */
  async recalculateDailyReport(date: string): Promise<DailySummary> {
    throw new Error('Not implemented');
  }

  /**
   * Generates a daily report for a specific date
   * Used by managers to force report generation
   * @param date Date in YYYY-MM-DD format
   * @returns The generated daily summary
   */
  private async calculateDailySummary(date: string): Promise<DailySummary> {
    if (!isValidDateString(date))
      throw new BadRequestException('Invalid date format. Use YYYY-MM-DD.');
    throw new Error('Not implemented');
  }

  /**
   * Scheduled job that runs daily at midnight to generate missing daily reports
   * Ensures all days have a report, even if no transactions occurred or if the day was missed
   */
  @Cron(CronExpression.EVERY_DAY_AT_MIDNIGHT)
  private async handleDailySummaryJob() {
    throw new Error('Not implemented');
  }
}
