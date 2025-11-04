import {
  BadRequestException,
  ConflictException,
  Inject,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import type { SupabaseClient } from '@supabase/supabase-js';
import { FindOptionsWhere, ILike, Repository } from 'typeorm';
import * as XLSX from 'xlsx';
import { ImportResultDto } from '../../common/dto/import-result.dto';
import { PagedResultDto } from '../../common/dto/paged-result.dto';
import { PaginationDto } from '../../common/dto/pagination.dto';
import { SUPABASE_CLIENT } from '../../supabase/supabase.client';
import { Role } from '../auth/entities/role.entity';
import { ChangePasswordDto } from './dto/change-password.dto';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { UserFilterDto } from './dto/user-filter.dto';
import { User } from './entities/user.entity';

type ExcelRow = Partial<{
  name: string;
  lastName: string;
  username: string; // email
  role: string; // role name
  roleId: number | string;
  password: string;
}>;

@Injectable()
export class UserService {
  constructor(
    @InjectRepository(User) private readonly userRepo: Repository<User>,
    @InjectRepository(Role) private readonly roleRepo: Repository<Role>,
    @Inject(SUPABASE_CLIENT) private readonly supabase: SupabaseClient
  ) {}

  /**
   * Creates a new user (Supabase Auth + perfil local con rol)
   */
  async create(dto: CreateUserDto): Promise<User> {
    // Validar rol
    const role = await this.roleRepo.findOne({ where: { id: dto.roleId } });
    if (!role) throw new NotFoundException('Role not found');

    const existingUser = await this.userRepo.findOne({ where: { username: dto.username } });
    if (existingUser) throw new ConflictException('Username already exists');

    // Crear en Supabase (admin)
    const { data, error } = await this.supabase.auth.admin.createUser({
      email: dto.username,
      password: dto.password,
      email_confirm: true, // opcional: marcar confirmación
      user_metadata: { name: dto.name, lastName: dto.lastName },
    });
    if (error || !data.user) {
      throw new BadRequestException(`Supabase createUser failed: ${error?.message ?? 'unknown'}`);
    }

    // Crear perfil local
    const user = this.userRepo.create({
      name: dto.name,
      lastName: dto.lastName,
      username: dto.username,
      authUserId: data.user.id,
      role,
    });
    return this.userRepo.save(user);
  }

  async update(id: number, dto: UpdateUserDto): Promise<User> {
    const user = await this.userRepo.findOne({ where: { id }, relations: { role: true } });
    if (!user) throw new NotFoundException('User not found');

    // Si cambia el rol
    if (dto.roleId && (!user.role || user.role.id !== dto.roleId)) {
      const role = await this.roleRepo.findOne({ where: { id: dto.roleId } });
      if (!role) throw new NotFoundException('Role not found');
      user.role = role;
    }

    // Si cambia el email/username u otros metadatos, actualizar también en Supabase
    const mustUpdateAuth =
      (dto.username && dto.username !== user.username) ||
      (dto.name && dto.name !== user.name) ||
      (dto.lastName && dto.lastName !== user.lastName);

    if (mustUpdateAuth) {
      const { error } = await this.supabase.auth.admin.updateUserById(user.authUserId, {
        email: dto.username ?? user.username,
        user_metadata: {
          name: dto.name ?? user.name,
          lastName: dto.lastName ?? user.lastName,
        },
      });
      if (error) throw new BadRequestException(`Supabase updateUser failed: ${error.message}`);
    }

    // Actualizar local
    user.name = dto.name ?? user.name;
    user.lastName = dto.lastName ?? user.lastName;
    user.username = dto.username ?? user.username;
    return this.userRepo.save(user);
  }

  async remove(id: number): Promise<void> {
    const user = await this.userRepo.findOne({ where: { id } });
    if (!user) return;

    // borrar en Supabase
    const { error } = await this.supabase.auth.admin.deleteUser(user.authUserId);
    if (error) throw new BadRequestException(`Supabase deleteUser failed: ${error.message}`);

    // borrar perfil local
    await this.userRepo.delete({ id });
  }

  async getUserById(id: number): Promise<User> {
    const user = await this.userRepo.findOne({
      where: { id },
      relations: { role: { privileges: true } },
    });
    if (!user) throw new NotFoundException('User not found');
    return user;
  }

  async listUsers(filter: UserFilterDto, pagination: PaginationDto): Promise<PagedResultDto<User>> {
    const page = Math.max(1, pagination.page ?? 1);
    const size = Math.min(100, Math.max(1, pagination.size ?? 10));

    const where: FindOptionsWhere<User> = {};

    if (filter.search) {
      // búsqueda simple por username
      (where as Record<string, unknown>).username = ILike(`%${filter.search}%`);
    }
    if (filter.name) (where as Record<string, unknown>).name = ILike(`%${filter.name}%`);
    if (filter.lastName)
      (where as Record<string, unknown>).lastName = ILike(`%${filter.lastName}%`);
    if (filter.roleId) (where as Record<string, unknown>).role = { id: filter.roleId };

    const [data, total] = await this.userRepo.findAndCount({
      where,
      relations: { role: true },
      order: { id: 'ASC' },
      take: size,
      skip: (page - 1) * size,
    });

    return { data, total, page, size };
  }

  /**
   * Importación desde Excel.
   * Espera columnas: name, lastName, username (email), role (opcional), roleId (opcional), password (opcional)
   */
  async importUsersFromExcel(fileBuffer: Buffer): Promise<ImportResultDto<User>> {
    if (!fileBuffer) throw new BadRequestException('file is required');

    const wb = XLSX.read(fileBuffer, { type: 'buffer' });
    const sheetName = wb.SheetNames[0];
    const rows = XLSX.utils.sheet_to_json<ExcelRow>(wb.Sheets[sheetName] || {}, { defval: '' });

    // Cargar roles una vez
    const allRoles = await this.roleRepo.find();
    const rolesByName = new Map<string, Role>();
    const rolesById = new Map<number, Role>();
    allRoles.forEach((r) => {
      rolesByName.set(r.name.toLowerCase(), r);
      rolesById.set(r.id, r);
    });

    // Fallback de rol por id si no viene en el excel (opcional)
    const DEFAULT_ROLE_ID = Number(process.env.DEFAULT_ROLE_ID ?? 0);

    const result: ImportResultDto<User> = { created: 0, skipped: 0, errors: [], entities: [] };

    // helper de password fuerte si no viene en Excel
    const strongTempPassword = () => {
      // 16+ chars con mayúsculas, minúsculas, dígitos y símbolos
      const base =
        Math.random().toString(36).slice(-10) + Math.random().toString(36).toUpperCase().slice(-4);
      return `Ch@nge_${Date.now()}_${base}!`;
    };

    for (let i = 0; i < rows.length; i++) {
      const row = rows[i];
      const excelRow = i + 2; // considera cabeceras

      try {
        const name = String(row.name ?? '').trim();
        const lastName = String(row.lastName ?? '').trim();
        const username = String(row.username ?? '').trim(); // email
        const roleName = String(row.role ?? '').trim();
        const roleIdIn =
          row.roleId !== undefined && row.roleId !== null && `${row.roleId}`.trim() !== ''
            ? Number(row.roleId)
            : undefined;

        // Permitir contraseñas en el Excel (columna "password")
        const rawPassword = String(row.password ?? '').trim();
        const password = rawPassword || strongTempPassword();

        if (!name || !lastName || !username) {
          result.skipped++;
          result.errors.push({
            row: excelRow,
            reason: 'Missing required fields: name, lastName, username',
          });
          continue;
        }

        // Resolver rol: por id, por nombre, o DEFAULT_ROLE_ID
        let role: Role | undefined;
        if (roleIdIn && rolesById.has(roleIdIn)) {
          role = rolesById.get(roleIdIn)!;
        } else if (roleName) {
          role = rolesByName.get(roleName.toLowerCase());
        } else if (DEFAULT_ROLE_ID && rolesById.has(DEFAULT_ROLE_ID)) {
          role = rolesById.get(DEFAULT_ROLE_ID)!;
        }

        if (!role) {
          result.skipped++;
          result.errors.push({
            row: excelRow,
            reason: 'Unknown role. Provide "role" (name) or "roleId".',
          });
          continue;
        }

        // evitar duplicados por username en perfil local
        const existsLocal = await this.userRepo.findOne({ where: { username } });
        if (existsLocal) {
          result.skipped++;
          result.errors.push({ row: excelRow, reason: 'Username already exists in local profile' });
          continue;
        }

        // Crear en Supabase Auth (admin)
        const { data: created, error: createErr } = await this.supabase.auth.admin.createUser({
          email: username,
          password,
          email_confirm: true,
          user_metadata: { name, lastName, imported: true },
        });

        if (createErr || !created?.user) {
          result.skipped++;
          result.errors.push({
            row: excelRow,
            reason: `Supabase error: ${createErr?.message ?? 'unknown'}`,
          });
          continue;
        }

        // Crear perfil local
        const entity = this.userRepo.create({
          name,
          lastName,
          username,
          authUserId: created.user.id,
          role,
        });
        const saved = await this.userRepo.save(entity);

        result.created++;
        result.entities!.push(saved);
      } catch (e: unknown) {
        const reason = e instanceof Error ? e.message : 'unknown';
        result.skipped++;
        result.errors.push({ row: excelRow, reason });
      }
    }

    return result;
  }

  /**
   * Cambia contraseña en Supabase (verificando la actual).
   */
  async changePassword(userId: number, dto: ChangePasswordDto): Promise<void> {
    if (dto.newPassword !== dto.confirmPassword) {
      throw new BadRequestException('Passwords do not match');
    }
    const user = await this.userRepo.findOne({ where: { id: userId } });
    if (!user) throw new NotFoundException('User not found');

    // Verificar credenciales actuales (login con Supabase)
    const { data: signIn, error: signErr } = await this.supabase.auth.signInWithPassword({
      email: user.username,
      password: dto.currentPassword,
    });
    if (signErr || !signIn.user) throw new UnauthorizedException('Current password is incorrect');

    // Actualizar password (admin)
    const { error } = await this.supabase.auth.admin.updateUserById(user.authUserId, {
      password: dto.newPassword,
    });
    if (error) throw new BadRequestException(`Supabase update password failed: ${error.message}`);
  }

  /**
   * Envía/enlaza un reset de contraseña mediante Supabase
   */
  async resetPassword(userId: number): Promise<void> {
    const user = await this.userRepo.findOne({ where: { id: userId } });
    if (!user) throw new NotFoundException('User not found');

    const { error } = await this.supabase.auth.admin.generateLink({
      type: 'recovery',
      email: user.username,
    });
    if (error) throw new BadRequestException(`Supabase generateLink failed: ${error.message}`);
  }
}
