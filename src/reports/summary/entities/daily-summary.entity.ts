import { Column, CreateDateColumn, Entity, PrimaryColumn } from 'typeorm';

@Entity('daily_summaries')
export class DailySummary {
  @PrimaryColumn()
  id: number;

  @CreateDateColumn({ type: 'date' })
  date: Date;

  @Column({ type: 'float', name: 'initial_balance' })
  initialBalance: number;

  @Column({ type: 'float', name: 'total_cash_sales' })
  totalCashSales: number;

  @Column({ type: 'float', name: 'total_credit_sales' })
  totalCreditSales: number;

  @Column({ type: 'float', name: 'total_income' })
  totalIncome: number;

  @Column({ type: 'float', name: 'total_expenses' })
  totalExpenses: number;

  @Column({ type: 'float', name: 'final_balance' })
  finalBalance: number;

  @Column({ type: 'float', name: 'total_profit' })
  totalProfit: number;
}
