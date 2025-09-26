import { Column, Entity, JoinColumn, ManyToOne, PrimaryColumn } from 'typeorm';
import { IncomeConcept } from '../../../catalogs/concepts/entities/income-concept.entity';
import { PaymentMethod } from '../../../catalogs/payments/entities/payment-method.entity';
import { PaymentType } from '../../../catalogs/payments/entities/payment-type.entity';
import { User } from '../../../core/user/entities/user.entity';
import { Person } from '../../person/entities/person.entity';

@Entity('incomes')
export class Income {
  @PrimaryColumn()
  id: number;

  @Column({ type: 'integer' })
  value: number;

  @Column({ name: 'additional_detail', type: 'varchar', length: 50, nullable: true })
  additionalDetail?: string;

  @Column({ type: 'date' })
  date: Date;

  @ManyToOne(() => Person, (person) => person.incomes, { nullable: true })
  @JoinColumn({ name: 'person_document_number' })
  person?: Person;

  @ManyToOne(() => PaymentMethod, (paymentMethod) => paymentMethod.incomes)
  @JoinColumn({ name: 'payment_method_code' })
  paymentMethod: PaymentMethod;

  @ManyToOne(() => PaymentType, (paymentType) => paymentType.incomes)
  @JoinColumn({ name: 'payment_type_code' })
  paymentType: PaymentType;

  @ManyToOne(() => IncomeConcept, (incomeConcept) => incomeConcept.incomes)
  @JoinColumn({ name: 'income_concept_code' })
  incomeConcept: IncomeConcept;

  @ManyToOne(() => User, (user) => user.expenses)
  @JoinColumn({ name: 'user_id' })
  user: User;
}
