import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from 'src/core/user/entities/user.entity';
import { SUPABASE_CLIENT, supabaseClientFactory } from './supabase.client';
import { DbController } from './supabase.controller';

@Module({
  providers: [{ provide: SUPABASE_CLIENT, useFactory: supabaseClientFactory }],
  exports: [SUPABASE_CLIENT, TypeOrmModule.forFeature([User])], // tambien exportamos el repositorio de los usuarios por SupabaseGuard
  imports: [TypeOrmModule.forFeature([User])],
  controllers: [DbController],
})
export class SupabaseModule {}
