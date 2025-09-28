import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { SupabaseModule } from '../../supabase/supabase.module';
import { Person } from './entities/person.entity';
import { PersonService } from './person.service';

@Module({
  imports: [SupabaseModule, TypeOrmModule.forFeature([Person])],
  providers: [PersonService],
  exports: [PersonService],
})
export class PersonModule {}
