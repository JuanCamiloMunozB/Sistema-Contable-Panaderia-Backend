import {
  Inject,
  Injectable,
  Logger,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import type { SupabaseClient } from '@supabase/supabase-js';
import { Repository } from 'typeorm';
import { SUPABASE_CLIENT } from '../../supabase/supabase.client';
import { User } from '../user/entities/user.entity';
import { LoginDto } from './dto/login.dto';
import { Privilege } from './entities/privilege.entity';
import { Role } from './entities/role.entity';

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);
  constructor(
    @InjectRepository(User) private readonly userRepo: Repository<User>,
    @InjectRepository(Role) private readonly roleRepo: Repository<Role>,
    @InjectRepository(Privilege) private readonly privRepo: Repository<Privilege>,
    @Inject(SUPABASE_CLIENT) private readonly supabase: SupabaseClient
  ) {}

  /**
   * Validates user credentials against Supabase Auth.
   * We assume username is the email.
   */
  async validateUser(username: string, password: string): Promise<User | null> {
    const { data, error } = await this.supabase.auth.signInWithPassword({
      email: username,
      password,
    });
    if (error || !data.user) return null;

    // Buscar nuestro usuario (perfil) por authUserId
    const authUserId = data.user.id;
    const user = await this.userRepo.findOne({
      where: { authUserId },
      relations: { role: { privileges: true } },
    });
    return user ?? null;
  }

  /**
   * Logs in a user using Supabase Auth and returns tokens.
   */
  async login(dto: LoginDto) {
    const { data, error } = await this.supabase.auth.signInWithPassword({
      email: dto.username,
      password: dto.password,
    });
    if (error || !data.session) {
      this.logger.warn({ where: 'auth.login', supabaseError: error, hasSession: !!data?.session });
      throw new UnauthorizedException('Invalid credentials');
    }

    const user = await this.userRepo.findOne({
      where: { authUserId: data.user.id },
      relations: { role: { privileges: true } },
    });

    return {
      accessToken: data.session.access_token,
      refreshToken: data.session.refresh_token ?? undefined,
      user: {
        id: user?.id,
        name: user?.name,
        lastName: user?.lastName,
        username: user?.username,
        role: user?.role,
      },
    };
  }

  /**
   * Refreshes access token using Supabase refresh token.
   */
  async refreshToken(token: string): Promise<{ accessToken: string }> {
    const { data, error } = await this.supabase.auth.refreshSession({ refresh_token: token });
    if (error || !data.session) {
      throw new UnauthorizedException('Invalid refresh token');
    }
    return { accessToken: data.session.access_token };
  }

  /**
   * Logs out a user.
   * Nota: Supabase no expone invalidación global por admin para todos los dispositivos;
   * el logout es típicamente client-side (borrar tokens). Aquí usamos signOut() como no-op seguro.
   */
  async logout(userId: number): Promise<void> {
    // marcar el parámetro como usado para eslint y dejar rastro en logs
    this.logger.debug({ where: 'auth.logout', userId });
    await this.supabase.auth.signOut();
  }

  async listRoles(): Promise<Role[]> {
    return this.roleRepo.find({ relations: { privileges: true } });
  }

  async getRole(id: number): Promise<Role> {
    const role = await this.roleRepo.findOne({ where: { id }, relations: { privileges: true } });
    if (!role) throw new NotFoundException('Role not found');
    return role;
  }

  async listPrivileges(): Promise<Privilege[]> {
    return this.privRepo.find();
  }

  async getPrivilege(id: number): Promise<Privilege> {
    const priv = await this.privRepo.findOne({ where: { id } });
    if (!priv) throw new NotFoundException('Privilege not found');
    return priv;
  }

  async assignRoleToUser(userId: number, roleId: number): Promise<void> {
    const [user, role] = await Promise.all([
      this.userRepo.findOne({ where: { id: userId } }),
      this.roleRepo.findOne({ where: { id: roleId } }),
    ]);
    if (!user) throw new NotFoundException('User not found');
    if (!role) throw new NotFoundException('Role not found');
    user.role = role;
    await this.userRepo.save(user);
  }

  async removeRoleFromUser(userId: number, roleId: number): Promise<void> {
    const user = await this.userRepo.findOne({ where: { id: userId }, relations: { role: true } });
    if (!user) throw new NotFoundException('User not found');
    if (!user.role || user.role.id !== roleId) return; // nada que remover

    // Evita asignaciones `any`: usa la API de relaciones de TypeORM
    await this.userRepo.createQueryBuilder().relation(User, 'role').of(user).set(null);
  }

  async assignPrivilegeToRole(roleId: number, privilegeId: number): Promise<void> {
    const [role, priv] = await Promise.all([
      this.roleRepo.findOne({ where: { id: roleId }, relations: { privileges: true } }),
      this.privRepo.findOne({ where: { id: privilegeId } }),
    ]);
    if (!role) throw new NotFoundException('Role not found');
    if (!priv) throw new NotFoundException('Privilege not found');

    const has = role.privileges?.some((p) => p.id === privilegeId);
    if (!has) {
      role.privileges = [...(role.privileges ?? []), priv];
      await this.roleRepo.save(role);
    }
  }

  async removePrivilegeFromRole(roleId: number, privilegeId: number): Promise<void> {
    const role = await this.roleRepo.findOne({
      where: { id: roleId },
      relations: { privileges: true },
    });
    if (!role) throw new NotFoundException('Role not found');

    role.privileges = (role.privileges ?? []).filter((p) => p.id !== privilegeId);
    await this.roleRepo.save(role);
  }

  async hasPrivilege(userId: number, privilegeName: string): Promise<boolean> {
    const user = await this.userRepo.findOne({
      where: { id: userId },
      relations: { role: { privileges: true } },
    });
    if (!user || !user.role) return false;
    return (user.role.privileges ?? []).some((p) => p.name === privilegeName);
  }
}
