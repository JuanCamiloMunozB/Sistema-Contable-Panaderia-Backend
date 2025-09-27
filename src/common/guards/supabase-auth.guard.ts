import {
  CanActivate,
  ExecutionContext,
  Inject,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { InjectRepository } from '@nestjs/typeorm';
import type { SupabaseClient } from '@supabase/supabase-js';
import { Repository } from 'typeorm';
import { SUPABASE_CLIENT } from '../../core/supabase.client';
import { User } from '../../core/user/entities/user.entity';
import { IS_PUBLIC_KEY } from '../decorators/public.decorator';

@Injectable()
export class SupabaseAuthGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    @Inject(SUPABASE_CLIENT) private readonly supabase: SupabaseClient,
    @InjectRepository(User) private readonly userRepo: Repository<User>
  ) {}

  private extractToken(req: any): string | null {
    const auth = req.headers['authorization'] || req.headers['Authorization'];
    if (!auth || typeof auth !== 'string') return null;
    const [type, token] = auth.split(' ');
    if (type?.toLowerCase() !== 'bearer' || !token) return null;
    return token;
  }

  async canActivate(ctx: ExecutionContext): Promise<boolean> {
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      ctx.getHandler(),
      ctx.getClass(),
    ]);

    if (isPublic) return true;
    const req = ctx.switchToHttp().getRequest();
    const token = this.extractToken(req);
    if (!token) throw new UnauthorizedException('Missing Bearer token');

    const { data, error } = await this.supabase.auth.getUser(token);
    if (error || !data?.user) throw new UnauthorizedException('Invalid or expired token');

    // mapear al perfil local por authUserId
    const authUserId = data.user.id;
    const user = await this.userRepo.findOne({
      where: { authUserId },
      relations: { role: { privileges: true } },
    });
    if (!user) throw new UnauthorizedException('Profile not found');

    req.user = {
      id: user.id,
      username: user.username,
      role: user.role?.name ?? null,
      privileges: (user.role?.privileges ?? []).map((p) => p.name),
      authUserId,
    };
    return true;
  }
}
