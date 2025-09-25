import { Column, Entity, OneToMany, PrimaryGeneratedColumn } from 'typeorm';
import { Expense } from '../../../transactions/expense/entities/expense.entity';
import { Income } from '../../../transactions/income/entities/income.entity';

@Entity('payment_methods')
export class PaymentMethod {
  @PrimaryGeneratedColumn()
  code: number;

  @Column()
  description: string;

  @OneToMany(() => Income, (income) => income.paymentMethod)
  incomes: Income[];

  @OneToMany(() => Expense, (expense) => expense.paymentMethod)
  expenses: Expense[];
}
