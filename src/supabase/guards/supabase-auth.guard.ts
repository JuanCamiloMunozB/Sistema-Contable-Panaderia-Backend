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
import type { Request } from 'express';
import { Repository } from 'typeorm';
import { IS_PUBLIC_KEY } from '../../common/decorators/public.decorator';
import { User } from '../../core/user/entities/user.entity';
import { SUPABASE_CLIENT } from '../supabase.client';

type AuthUserShape = {
  id: string;
};

type RequestUserPayload = {
  id: number;
  username: string;
  role: string | null;
  privileges: string[];
  authUserId: string;
};

type RequestWithUser = Request & { user?: RequestUserPayload };

@Injectable()
export class SupabaseAuthGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    @Inject(SUPABASE_CLIENT) private readonly supabase: SupabaseClient,
    @InjectRepository(User) private readonly userRepo: Repository<User>
  ) {}

  private extractToken(req: Request): string | null {
    const auth = req.headers['authorization'];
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

    const req = ctx.switchToHttp().getRequest<RequestWithUser>();
    const token = this.extractToken(req);
    if (!token) throw new UnauthorizedException('Missing Bearer token');

    const resp = await this.supabase.auth.getUser(token);
    if (resp.error || !resp.data?.user) {
      throw new UnauthorizedException('Invalid or expired token');
    }

    // mapear al perfil local por authUserId
    const authUserId = (resp.data.user as AuthUserShape).id;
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
