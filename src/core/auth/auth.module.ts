import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { SupabaseModule } from '../../supabase/supabase.module';
import { User } from '../user/entities/user.entity';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { Privilege } from './entities/privilege.entity';
import { Role } from './entities/role.entity';

@Module({
  imports: [SupabaseModule, TypeOrmModule.forFeature([User, Role, Privilege])],
  controllers: [AuthController],
  providers: [AuthService],
  exports: [AuthService],
})
export class AuthModule {}
