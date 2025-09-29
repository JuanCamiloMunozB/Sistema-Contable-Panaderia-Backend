import { Column, CreateDateColumn, Entity, OneToMany, PrimaryGeneratedColumn } from 'typeorm';
import { Expense } from '../../transactions/expense/entities/expense.entity';
import { Income } from '../../transactions/income/entities/income.entity';

@Entity('daily_summaries')
export class DailySummary {
  @PrimaryGeneratedColumn()
  id: number;

  @CreateDateColumn({ type: 'date', unique: true })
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

  @OneToMany(() => Income, (income) => income.dailySummary, { eager: false })
  incomes: Income[];

  @OneToMany(() => Expense, (expense) => expense.dailySummary, { eager: false })
  expenses: Expense[];
}
