import { Column, Entity, OneToMany, PrimaryGeneratedColumn } from 'typeorm';
import { Income } from '../../../transactions/income/entities/income.entity';

@Entity('income_concepts')
export class IncomeConcept {
  @PrimaryGeneratedColumn()
  code: number;

  @Column()
  description: string;

  @OneToMany(() => Income, (income) => income.incomeConcept)
  incomes: Income[];
}
