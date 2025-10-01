import { createParamDecorator, ExecutionContext } from '@nestjs/common';

type CurrentUserShape = {
  id: number;
  username: string;
  role: string | null;
  privileges: string[];
  authUserId: string;
} | null;

type RequestWithUser = {
  user?: Exclude<CurrentUserShape, null>;
};

export const CurrentUser = createParamDecorator(
  (_data: unknown, ctx: ExecutionContext): CurrentUserShape => {
    const req = ctx.switchToHttp().getRequest<RequestWithUser>();
    return req.user ?? null;
  }
);
