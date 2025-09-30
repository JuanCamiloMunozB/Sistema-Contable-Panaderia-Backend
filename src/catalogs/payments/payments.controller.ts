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
import { PaymentsService } from './payments.service';

@ApiTags('payments')
@ApiBearerAuth('bearer')
@ApiUnauthorizedResponse({ description: 'Missing/invalid token' })
@Controller('payments')
@UseGuards(SupabaseAuthGuard, PrivilegesGuard)
export class PaymentsController {
  constructor(private readonly paymentsService: PaymentsService) {}

  @Get('methods')
  @ApiOperation({ summary: 'Listar métodos de pago' })
  @ApiOkResponse({ description: 'Lista de métodos de pago' })
  findAllMethods() {
    return this.paymentsService.findAllMethods();
  }

  @Get('methods/:code')
  @ApiOperation({ summary: 'Obtener método de pago por código' })
  @ApiParam({ name: 'code', type: Number })
  @ApiOkResponse({ description: 'Método de pago' })
  @ApiNotFoundResponse({ description: 'Payment method not found' })
  findMethodByCode(@Param('code', ParseIntPipe) code: number) {
    return this.paymentsService.findMethodByCode(code);
  }

  @Get('types')
  @ApiOperation({ summary: 'Listar tipos de pago' })
  @ApiOkResponse({ description: 'Lista de tipos de pago' })
  findAllTypes() {
    return this.paymentsService.findAllTypes();
  }

  @Get('types/:code')
  @ApiOperation({ summary: 'Obtener tipo de pago por código' })
  @ApiParam({ name: 'code', type: Number })
  @ApiOkResponse({ description: 'Tipo de pago' })
  @ApiNotFoundResponse({ description: 'Payment type not found' })
  findTypeByCode(@Param('code', ParseIntPipe) code: number) {
    return this.paymentsService.findTypeByCode(code);
  }
}
