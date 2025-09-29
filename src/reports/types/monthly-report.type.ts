import { DailySummary } from '../entities/daily-summary.entity';

export type MonthlyReport = {
  month: number;
  year: number;
  totalIncome: number;
  totalExpenses: number;
  totalProfit: number;
  dailyReports: DailySummary[];
  averageDailyIncome: number;
  averageDailyExpenses: number;
  bestDay: { date: string; profit: number };
  worstDay: { date: string; profit: number };
};
