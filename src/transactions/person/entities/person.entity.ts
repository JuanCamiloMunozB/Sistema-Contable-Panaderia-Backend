import { Column, Entity, OneToMany, PrimaryColumn } from 'typeorm';
import { Expense } from '../../expense/entities/expense.entity';
import { Income } from '../../income/entities/income.entity';

@Entity('persons')
export class Person {
  @PrimaryColumn({ name: 'document_number', type: 'varchar', length: 15 })
  documentNumber: string;

  @Column({ name: 'document_type', type: 'varchar' })
  documentType?: string;

  @Column({ type: 'varchar', length: 30 })
  name: string;

  @OneToMany(() => Income, (income) => income.person)
  incomes: Income[];

  @OneToMany(() => Expense, (expense) => expense.person)
  expenses: Expense[];
}
