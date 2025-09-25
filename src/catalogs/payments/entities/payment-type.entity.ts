import { Column, Entity, OneToMany, PrimaryGeneratedColumn } from 'typeorm';
import { Expense } from '../../../transactions/expense/entities/expense.entity';
import { Income } from '../../../transactions/income/entities/income.entity';

@Entity('payment_types')
export class PaymentType {
  @PrimaryGeneratedColumn()
  code: number;

  @Column()
  description: string;

  @OneToMany(() => Income, (income) => income.paymentType)
  incomes: Income[];

  @OneToMany(() => Expense, (expense) => expense.paymentType)
  expenses: Expense[];
}
