import { Column, Entity, JoinTable, ManyToMany, OneToMany, PrimaryGeneratedColumn } from 'typeorm';
import { User } from '../../user/entities/user.entity';
import { Privilege } from './privilege.entity';

@Entity('roles')
export class Role {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  name: string;

  @OneToMany(() => User, (user) => user.role)
  users: User[];

  @ManyToMany(() => Privilege, (privilege) => privilege.roles)
  @JoinTable({
    name: 'roles_privileges', // nombre de la tabla intermedia
    joinColumn: { name: 'role_id', referencedColumnName: 'id' }, // columna que referencia a Role
    inverseJoinColumn: { name: 'privilege_id', referencedColumnName: 'id' }, // columna que referencia a privilege
  })
  privileges: Privilege[];
}
