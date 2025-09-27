import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Role } from '../auth/entities/role.entity';
import { SUPABASE_CLIENT, supabaseClientFactory } from '../supabase.client';
import { User } from './entities/user.entity';
import { UserController } from './user.controller';
import { UserService } from './user.service';

@Module({
  imports: [TypeOrmModule.forFeature([User, Role])],
  controllers: [UserController],
  providers: [
    UserService,
    { provide: SUPABASE_CLIENT, useFactory: supabaseClientFactory },
  ],
  exports: [UserService],
})
export class UserModule {}
