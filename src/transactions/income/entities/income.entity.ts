import { Column, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';
import { IncomeConcept } from '../../../catalogs/concepts/entities/income-concept.entity';
import { PaymentMethod } from '../../../catalogs/payments/entities/payment-method.entity';
import { PaymentType } from '../../../catalogs/payments/entities/payment-type.entity';
import { User } from '../../../core/user/entities/user.entity';
import { DailySummary } from '../../../reports/entities/daily-summary.entity';
import { Person } from '../../person/entities/person.entity';

@Entity('incomes')
export class Income {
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

  @ManyToOne(() => IncomeConcept, (incomeConcept) => incomeConcept.incomes)
  @JoinColumn({ name: 'income_concept_code' })
  incomeConcept: IncomeConcept;

  @ManyToOne(() => User, (user) => user.incomes)
  @JoinColumn({ name: 'user_id' })
  user: User;

  @ManyToOne(() => DailySummary, (dailySummary) => dailySummary.incomes, { nullable: true })
  @JoinColumn({ name: 'daily_summary_id' })
  dailySummary?: DailySummary;
}
