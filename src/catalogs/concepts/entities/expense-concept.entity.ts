import { Column, Entity, OneToMany, PrimaryGeneratedColumn } from 'typeorm';
import { Expense } from '../../../transactions/expense/entities/expense.entity';

@Entity('expense_concepts')
export class ExpenseConcept {
  @PrimaryGeneratedColumn()
  code: number;

  @Column()
  description: string;

  @OneToMany(() => Expense, (expense) => expense.expenseConcept)
  expenses: Expense[];
}
