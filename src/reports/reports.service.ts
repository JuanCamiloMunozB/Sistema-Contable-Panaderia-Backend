import { BadRequestException, Injectable } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { InjectRepository } from '@nestjs/typeorm';
import { Between, Repository } from 'typeorm';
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

  /** Helper: convierte Date|string|number a 'YYYY-MM-DD' de forma segura */
  private toISODateSafely(d: unknown): string {
    if (d instanceof Date) return d.toISOString().split('T')[0];
    if (typeof d === 'string') {
      // formato 'YYYY-MM-DD' → construye Date local segura
      const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(d);
      if (m) {
        const y = Number(m[1]),
          mo = Number(m[2]),
          da = Number(m[3]);
        const dt = new Date(y, mo - 1, da);
        return isNaN(dt.getTime()) ? '' : dt.toISOString().split('T')[0];
      }
      const dt = new Date(d);
      return isNaN(dt.getTime()) ? '' : dt.toISOString().split('T')[0];
    }
    if (typeof d === 'number') {
      const dt = new Date(d);
      return isNaN(dt.getTime()) ? '' : dt.toISOString().split('T')[0];
    }
    return '';
  }

  /**
   * Obtiene o crea el reporte diario para una fecha (YYYY-MM-DD)
   */
  async getOrCreateDailySummary(date: string): Promise<DailySummary> {
    if (!isValidDateString(date)) {
      throw new BadRequestException('Invalid date format. Use YYYY-MM-DD.');
    }

    // Construye Date sin TZ
    const [y, m, d] = date.split('-').map(Number);
    const targetDate = new Date(y, m - 1, d);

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

    if (existingSummary) return existingSummary;

    return this.calculateDailySummary(date);
  }

  /**
   * Reporte mensual consolidado
   */
  async getMonthlyReport(year: number, month: number): Promise<MonthlyReport> {
    if (!Number.isInteger(year) || year <= 0) {
      throw new BadRequestException('Invalid year. Use a positive integer.');
    }
    if (!Number.isInteger(month) || month < 1 || month > 12) {
      throw new BadRequestException('Invalid month. Use a number from 1 to 12.');
    }

    // Rango del mes
    const startDate = new Date(year, month - 1, 1);
    const endDate = new Date(year, month, 0); // último día del mes

    // Fetch
    const rawDailyReports = await this.dailySummaryRepository.find({
      where: { date: Between(startDate, endDate) },
      order: { date: 'ASC' },
    });

    // Normaliza date a Date real (si vino como string)
    const dailyReports = rawDailyReports.map((r) => {
      if (r.date instanceof Date) return r;
      const asString = r.date as unknown as string;
      const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(asString);
      const normalized = m
        ? new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]))
        : new Date(asString);
      return { ...r, date: normalized };
    });

    // Acumulados
    const totalIncome = dailyReports.reduce((acc, d) => acc + (d.totalIncome ?? 0), 0);
    const totalExpenses = dailyReports.reduce((acc, d) => acc + (d.totalExpenses ?? 0), 0);
    const totalProfit = dailyReports.reduce((acc, d) => acc + (d.totalProfit ?? 0), 0);

    // Promedios sobre días existentes
    const daysCount = dailyReports.length || 1;
    const averageDailyIncome = totalIncome / daysCount;
    const averageDailyExpenses = totalExpenses / daysCount;

    // Mejor / peor día por profit
    let bestDay = { date: '', profit: 0 };
    let worstDay = { date: '', profit: 0 };

    if (dailyReports.length) {
      const sortedByProfit = [...dailyReports].sort(
        (a, b) => (b.totalProfit ?? 0) - (a.totalProfit ?? 0)
      );
      const best = sortedByProfit[0];
      const worst = sortedByProfit[sortedByProfit.length - 1];
      bestDay = { date: this.toISODateSafely(best.date), profit: best.totalProfit ?? 0 };
      worstDay = { date: this.toISODateSafely(worst.date), profit: worst.totalProfit ?? 0 };
    }

    const report: MonthlyReport = {
      month,
      year,
      totalIncome,
      totalExpenses,
      totalProfit,
      dailyReports,
      averageDailyIncome,
      averageDailyExpenses,
      bestDay,
      worstDay,
    };

    return report;
  }

  /**
   * Recalcula un reporte diario existente
   */
  async recalculateDailyReport(date: string): Promise<DailySummary> {
    if (!isValidDateString(date)) {
      throw new BadRequestException('Invalid date format. Use YYYY-MM-DD.');
    }
    await this.dailySummaryRepository.delete({ date: new Date(date) });
    return this.calculateDailySummary(date);
  }

  /**
   * Calcula y guarda un reporte diario
   */
  private async calculateDailySummary(date: string): Promise<DailySummary> {
    if (!isValidDateString(date)) {
      throw new BadRequestException('Invalid date format. Use YYYY-MM-DD.');
    }

    const [y, m, d] = date.split('-').map(Number);
    const targetDate = new Date(y, m - 1, d);

    const incomeData = await this.incomeService.summarizeIncomesForDate(targetDate);
    const expenseData = await this.expenseService.summarizeExpensesForDate(targetDate);

    const totalIncome = incomeData.totalIncome;
    const totalExpenses = expenseData.totalExpense;

    const totalCashSales = incomeData.transactions
      .filter((i) => i.paymentType?.code === 1)
      .reduce((sum, i) => sum + i.value, 0);

    const totalCreditSales = incomeData.transactions
      .filter((i) => i.paymentType?.code === 2)
      .reduce((sum, i) => sum + i.value, 0);

    const previousDate = new Date(targetDate);
    previousDate.setDate(previousDate.getDate() - 1);

    let initialBalance = 0;
    try {
      const previousSummary = await this.dailySummaryRepository.findOne({
        where: { date: previousDate },
      });
      initialBalance = previousSummary?.finalBalance || 0;
    } catch {
      initialBalance = 0;
    }

    const finalBalance = initialBalance + totalIncome - totalExpenses;
    const totalProfit = totalIncome - totalExpenses;

    const dailySummary = this.dailySummaryRepository.create({
      date: targetDate,
      initialBalance,
      totalCashSales,
      totalCreditSales,
      totalIncome,
      totalExpenses,
      finalBalance,
      totalProfit,
      incomes: incomeData.transactions,
      expenses: expenseData.transactions,
    });

    return await this.dailySummaryRepository.save(dailySummary);
  }

  /** Job nocturno para generar faltantes */
  @Cron(CronExpression.EVERY_DAY_AT_MIDNIGHT)
  async handleDailySummaryJob() {
    try {
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);
      const yesterdayStr = yesterday.toISOString().split('T')[0];

      const existing = await this.dailySummaryRepository.findOne({ where: { date: yesterday } });
      if (!existing) {
        console.log(`Generating daily summary for ${yesterdayStr}`);
        await this.calculateDailySummary(yesterdayStr);
        console.log(`Daily summary generated successfully for ${yesterdayStr}`);
      } else {
        console.log(`Daily summary already exists for ${yesterdayStr}`);
      }
    } catch (error) {
      console.error('Error in daily summary job:', error);
    }
  }
}
