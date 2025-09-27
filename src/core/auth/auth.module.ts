import { Module } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { TypeOrmModule } from '@nestjs/typeorm';
import { SUPABASE_CLIENT, supabaseClientFactory } from '../supabase.client';
import { User } from '../user/entities/user.entity';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { Privilege } from './entities/privilege.entity';
import { Role } from './entities/role.entity';
import { PrivilegesGuard } from './guards/privileges.guard';
import { RolesGuard } from './guards/roles.guard';
import { SupabaseAuthGuard } from './guards/supabase-auth.guard';

@Module({
  imports: [TypeOrmModule.forFeature([User, Role, Privilege])],
  controllers: [AuthController],
  providers: [
    AuthService,
    { provide: SUPABASE_CLIENT, useFactory: supabaseClientFactory },
    SupabaseAuthGuard,
    RolesGuard,
    PrivilegesGuard,
    Reflector,
  ],
  exports: [AuthService, SupabaseAuthGuard, RolesGuard, PrivilegesGuard],
})
export class AuthModule {}
