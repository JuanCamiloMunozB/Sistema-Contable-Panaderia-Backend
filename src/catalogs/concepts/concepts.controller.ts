import { Controller, Get, Param, ParseIntPipe, UseGuards } from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { PrivilegesGuard } from '../../core/auth/guards/privileges.guard';
import { SupabaseAuthGuard } from '../../supabase/guards/supabase-auth.guard';
import { ConceptsService } from './concepts.service';

@ApiTags('concepts')
@ApiBearerAuth('bearer')
@ApiUnauthorizedResponse({ description: 'Missing/invalid token' })
@Controller('concepts')
@UseGuards(SupabaseAuthGuard, PrivilegesGuard)
export class ConceptsController {
  constructor(private readonly conceptsService: ConceptsService) {}

  @Get('expenses')
  @ApiOperation({ summary: 'Listar conceptos de gastos' })
  @ApiOkResponse({ description: 'Lista de conceptos de gastos' })
  findAllExpenseConcepts() {
    return this.conceptsService.findAllExpenseConcepts();
  }

  @Get('expenses/:code')
  @ApiOperation({ summary: 'Obtener concepto de gasto por código' })
  @ApiParam({ name: 'code', type: Number })
  @ApiOkResponse({ description: 'Concepto de gasto' })
  @ApiNotFoundResponse({ description: 'Expense concept not found' })
  findExpenseConceptByCode(@Param('code', ParseIntPipe) code: number) {
    return this.conceptsService.findExpenseConceptByCode(code);
  }

  @Get('incomes')
  @ApiOperation({ summary: 'Listar conceptos de ingresos' })
  @ApiOkResponse({ description: 'Lista de conceptos de ingresos' })
  findAllIncomeConcepts() {
    return this.conceptsService.findAllIncomeConcepts();
  }

  @Get('incomes/:code')
  @ApiOperation({ summary: 'Obtener concepto de ingreso por código' })
  @ApiParam({ name: 'code', type: Number })
  @ApiOkResponse({ description: 'Concepto de ingreso' })
  @ApiNotFoundResponse({ description: 'Income concept not found' })
  findIncomeConceptByCode(@Param('code', ParseIntPipe) code: number) {
    return this.conceptsService.findIncomeConceptByCode(code);
  }
}
