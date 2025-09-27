import { Module } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PrivilegesGuard } from '../../common/guards/privileges.guard';
import { SupabaseAuthGuard } from '../../common/guards/supabase-auth.guard';
import { SUPABASE_CLIENT, supabaseClientFactory } from '../supabase.client';
import { User } from '../user/entities/user.entity';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { Privilege } from './entities/privilege.entity';
import { Role } from './entities/role.entity';

@Module({
  imports: [TypeOrmModule.forFeature([User, Role, Privilege])],
  controllers: [AuthController],
  providers: [
    AuthService,
    { provide: SUPABASE_CLIENT, useFactory: supabaseClientFactory },
    SupabaseAuthGuard,
    PrivilegesGuard,
    Reflector,
  ],
  exports: [AuthService, SupabaseAuthGuard, PrivilegesGuard],
})
export class AuthModule {}
