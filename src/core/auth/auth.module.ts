import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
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
  ],
  exports: [AuthService],
})
export class AuthModule {}
