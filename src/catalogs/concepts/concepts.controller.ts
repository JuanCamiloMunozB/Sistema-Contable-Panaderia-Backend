import { Controller, Get, Param, ParseIntPipe, UseGuards } from '@nestjs/common';
import { PrivilegesGuard } from '../../core/auth/guards/privileges.guard';
import { SupabaseAuthGuard } from '../../supabase/guards/supabase-auth.guard';
import { ConceptsService } from './concepts.service';

@Controller('concepts')
@UseGuards(SupabaseAuthGuard, PrivilegesGuard)
export class ConceptsController {
  constructor(private readonly conceptsService: ConceptsService) {}

  @Get('expenses')
  findAllExpenseConcepts() {
    return this.conceptsService.findAllExpenseConcepts();
  }

  @Get('expenses/:code')
  findExpenseConceptByCode(@Param('code', ParseIntPipe) code: number) {
    return this.conceptsService.findExpenseConceptByCode(code);
  }

  @Get('incomes')
  findAllIncomeConcepts() {
    return this.conceptsService.findAllIncomeConcepts();
  }

  @Get('incomes/:code')
  findIncomeConceptByCode(@Param('code', ParseIntPipe) code: number) {
    return this.conceptsService.findIncomeConceptByCode(code);
  }
}
