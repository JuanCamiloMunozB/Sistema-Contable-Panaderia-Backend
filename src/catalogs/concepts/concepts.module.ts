import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { SupabaseModule } from '../../supabase/supabase.module';
import { ConceptsController } from './concepts.controller';
import { ConceptsService } from './concepts.service';
import { ExpenseConcept } from './entities/expense-concept.entity';
import { IncomeConcept } from './entities/income-concept.entity';

@Module({
  controllers: [ConceptsController],
  providers: [ConceptsService],
  imports: [SupabaseModule, TypeOrmModule.forFeature([IncomeConcept, ExpenseConcept])],
  exports: [ConceptsService],
})
export class ConceptsModule {}
