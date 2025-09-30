import { BadRequestException, Injectable } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { isValidDateString } from '../common/utils/date.utils';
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
    if (!isValidDateString(date)) {
      throw new BadRequestException('Invalid date format. Use YYYY-MM-DD.');
    }

    // Try to find existing summary
    // Create date object without timezone issues by parsing the date string components
    const [year, month, day] = date.split('-').map(Number);
    const targetDate = new Date(year, month - 1, day); // month is 0-indexed

    const existingSummary = await this.dailySummaryRepository.findOne({
      where: { date: targetDate },
      relations: {
        incomes: {
          person: true,
          paymentMethod: true,
          paymentType: true,
          incomeConcept: true,
          user: true,
        },
        expenses: {
          person: true,
          paymentMethod: true,
          paymentType: true,
          expenseConcept: true,
          user: true,
        },
      },
    });

    if (existingSummary) {
      return existingSummary;
    }

    // Generate new summary if not found
    return this.calculateDailySummary(date);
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
    if (!isValidDateString(date)) {
      throw new BadRequestException('Invalid date format. Use YYYY-MM-DD.');
    }

    // Delete existing summary if it exists
    await this.dailySummaryRepository.delete({ date: new Date(date) });

    // Generate new summary
    return this.calculateDailySummary(date);
  }

  /**
   * Generates a daily report for a specific date
   * Used by managers to force report generation
   * @param date Date in YYYY-MM-DD format
   * @returns The generated daily summary
   */
  private async calculateDailySummary(date: string): Promise<DailySummary> {
    if (!isValidDateString(date)) {
      throw new BadRequestException('Invalid date format. Use YYYY-MM-DD.');
    }

    // Create date object without timezone issues
    const [year, month, day] = date.split('-').map(Number);
    const targetDate = new Date(year, month - 1, day);

    // Get all incomes and expenses for the day using the summary methods
    const incomeData = await this.incomeService.summarizeIncomesForDate(targetDate);
    const expenseData = await this.expenseService.summarizeExpensesForDate(targetDate);

    // Calculate totals
    const totalIncome = incomeData.totalIncome;
    const totalExpenses = expenseData.totalExpense;

    // Calculate cash and credit sales (where cash sales (contado) code is 1 and credit (credito) code is 2)
    const totalCashSales = incomeData.transactions
      .filter((income) => income.paymentType?.code === 1)
      .reduce((sum, income) => sum + income.value, 0);

    const totalCreditSales = incomeData.transactions
      .filter((income) => income.paymentType?.code === 2)
      .reduce((sum, income) => sum + income.value, 0);

    // Get previous day's final balance as initial balance
    const previousDate = new Date(targetDate);
    previousDate.setDate(previousDate.getDate() - 1);

    let initialBalance = 0;
    try {
      const previousSummary = await this.dailySummaryRepository.findOne({
        where: { date: previousDate },
      });
      initialBalance = previousSummary?.finalBalance || 0;
    } catch {
      // If no previous summary exists, initial balance is 0
      initialBalance = 0;
    }

    // Calculate final balance and profit
    const finalBalance = initialBalance + totalIncome - totalExpenses;
    const totalProfit = totalIncome - totalExpenses;

    // Create and save the daily summary
    const dailySummary = this.dailySummaryRepository.create({
      date: targetDate,
      initialBalance,
      totalCashSales,
      totalCreditSales,
      totalIncome,
      totalExpenses,
      finalBalance,
      totalProfit,
      // Associate the transactions to the summary
      incomes: incomeData.transactions,
      expenses: expenseData.transactions,
    });

    return await this.dailySummaryRepository.save(dailySummary);
  }

  /**
   * Scheduled job that runs daily at midnight to generate missing daily reports
   * Ensures all days have a report, even if no transactions occurred or if the day was missed
   */
  @Cron(CronExpression.EVERY_DAY_AT_MIDNIGHT)
  async handleDailySummaryJob() {
    try {
      // Generate report for yesterday (since we run at midnight, we want previous day)
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);
      const yesterdayStr = yesterday.toISOString().split('T')[0];

      // Check if report already exists
      const existingReport = await this.dailySummaryRepository.findOne({
        where: { date: yesterday },
      });

      if (!existingReport) {
        console.log(`Generating daily summary for ${yesterdayStr}`);
        await this.calculateDailySummary(yesterdayStr);
        console.log(`Daily summary generated successfully for ${yesterdayStr}`);
      } else {
        console.log(`Daily summary already exists for ${yesterdayStr}`);
      }
    } catch (error) {
      console.error('Error in daily summary job:', error);
      // Don't rethrow - we don't want to crash the app :P
    }
  }
}
