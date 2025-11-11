import { Column, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';
import { ExpenseConcept } from '../../../catalogs/concepts/entities/expense-concept.entity';
import { PaymentMethod } from '../../../catalogs/payments/entities/payment-method.entity';
import { PaymentType } from '../../../catalogs/payments/entities/payment-type.entity';
import { User } from '../../../core/user/entities/user.entity';
import { DailySummary } from '../../../reports/entities/daily-summary.entity';
import { Person } from '../../person/entities/person.entity';

@Entity('expenses')
export class Expense {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'integer' })
  value: number;

  @Column({ name: 'additional_detail', type: 'varchar', length: 500, nullable: true })
  additionalDetail?: string;

  @Column()
  date: Date;

  @ManyToOne(() => Person, (person) => person.incomes, { nullable: true })
  @JoinColumn({ name: 'person_document_number' })
  person?: Person | null;

  @ManyToOne(() => PaymentMethod, (paymentMethod) => paymentMethod.incomes)
  @JoinColumn({ name: 'payment_method_code' })
  paymentMethod: PaymentMethod;

  @ManyToOne(() => PaymentType, (paymentType) => paymentType.incomes)
  @JoinColumn({ name: 'payment_type_code' })
  paymentType: PaymentType;

  @ManyToOne(() => ExpenseConcept, (expenseConcept) => expenseConcept.expenses)
  @JoinColumn({ name: 'expense_concept_code' })
  expenseConcept: ExpenseConcept;

  @ManyToOne(() => User, (user) => user.expenses)
  @JoinColumn({ name: 'user_id' })
  user: User;

  @ManyToOne(() => DailySummary, (dailySummary) => dailySummary.expenses, { nullable: true })
  @JoinColumn({ name: 'daily_summary_id' })
  dailySummary?: DailySummary;
}
