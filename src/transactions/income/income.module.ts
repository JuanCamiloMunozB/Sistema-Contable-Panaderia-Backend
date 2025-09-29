import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CatalogsModule } from '../../catalogs/catalogs.module';
import { CoreModule } from '../../core/core.module';
import { SupabaseModule } from '../../supabase/supabase.module';
import { PersonModule } from '../person/person.module';
import { Income } from './entities/income.entity';
import { IncomeController } from './income.controller';
import { IncomeService } from './income.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([Income]),
    SupabaseModule,
    PersonModule,
    CatalogsModule,
    CoreModule,
  ],
  controllers: [IncomeController],
  providers: [IncomeService],
  exports: [IncomeService],
})
export class IncomeModule {}
