import { SetMetadata } from '@nestjs/common';
export const PRIVS_KEY = 'required_privileges';
export const RequirePrivileges = (...privs: string[]) => SetMetadata(PRIVS_KEY, privs);
