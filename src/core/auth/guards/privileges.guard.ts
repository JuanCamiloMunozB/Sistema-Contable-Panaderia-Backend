import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import type { Request } from 'express';
import { PRIVS_KEY } from '../../../common/decorators/require-privileges.decorator';

type SafeUser = { privileges?: string[] } | undefined;
type RequestWithUser = Request & { user?: SafeUser };

@Injectable()
export class PrivilegesGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(ctx: ExecutionContext): boolean {
    const required = this.reflector.getAllAndOverride<string[]>(PRIVS_KEY, [
      ctx.getHandler(),
      ctx.getClass(),
    ]);
    if (!required || required.length === 0) return true;

    const req = ctx.switchToHttp().getRequest<RequestWithUser>();
    const userPrivs: string[] = Array.isArray(req.user?.privileges) ? req.user.privileges : [];
    return required.every((r) => userPrivs.includes(r));
  }
}
