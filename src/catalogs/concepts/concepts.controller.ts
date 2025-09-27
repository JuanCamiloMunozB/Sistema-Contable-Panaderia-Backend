import { Controller, Get, Param, ParseIntPipe } from '@nestjs/common';
import { ConceptsService } from './concepts.service';

@Controller('concepts')
export class ConceptsController {
  constructor(private readonly conceptsService: ConceptsService) {}

  @Get('expense')
  findAllExpenseConcepts() {
    return this.conceptsService.findAllExpenseConcepts();
  }

  @Get('expense/:code')
  findExpenseConceptByCode(@Param('code', ParseIntPipe) code: number) {
    return this.conceptsService.findExpenseConceptByCode(code);
  }

  @Get('income')
  findAllIncomeConcepts() {
    return this.conceptsService.findAllIncomeConcepts();
  }

  @Get('income/:code')
  findIncomeConceptByCode(@Param('code', ParseIntPipe) code: number) {
    return this.conceptsService.findIncomeConceptByCode(code);
  }
}
