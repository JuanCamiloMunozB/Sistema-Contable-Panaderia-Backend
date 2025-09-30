import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CatalogsModule } from '../../catalogs/catalogs.module';
import { CoreModule } from '../../core/core.module';
import { SupabaseModule } from '../../supabase/supabase.module';
import { PersonModule } from '../person/person.module';
import { Expense } from './entities/expense.entity';
import { ExpenseController } from './expense.controller';
import { ExpenseService } from './expense.service';

@Module({
  controllers: [ExpenseController],
  providers: [ExpenseService],
  imports: [
    TypeOrmModule.forFeature([Expense]),
    SupabaseModule,
    PersonModule,
    CatalogsModule,
    CoreModule,
  ],
  exports: [ExpenseService],
})
export class ExpenseModule {}
