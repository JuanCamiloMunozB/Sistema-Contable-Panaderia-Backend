import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
  Unique,
} from 'typeorm';
import { Expense } from '../../../transactions/expense/entities/expense.entity';
import { Income } from '../../../transactions/income/entities/income.entity';
import { Role } from '../../auth/entities/role.entity';

@Entity('users')
@Unique(['username'])
@Unique(['authUserId'])
export class User {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  name: string;

  @Column({ name: 'last_name' })
  lastName: string;

  // username será el email con el que el usuario inicia sesión en Supabase
  @Column({ unique: true })
  username: string;

  // UID (UUID) del usuario en Supabase Auth
  @Column({ name: 'auth_user_id', type: 'uuid' })
  authUserId: string;

  @ManyToOne(() => Role, (role) => role.users)
  @JoinColumn({ name: 'roleId' })
  role: Role;

  @OneToMany(() => Income, (income) => income.user)
  incomes: Income[];

  @OneToMany(() => Expense, (expense) => expense.user)
  expenses: Expense[];
}
