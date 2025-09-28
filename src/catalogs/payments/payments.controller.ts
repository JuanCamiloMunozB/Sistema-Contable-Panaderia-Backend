import { Controller, Get, Param, ParseIntPipe, UseGuards } from '@nestjs/common';
import { PrivilegesGuard } from '../../core/auth/guards/privileges.guard';
import { SupabaseAuthGuard } from '../../supabase/guards/supabase-auth.guard';
import { PaymentsService } from './payments.service';

@Controller('payments')
@UseGuards(SupabaseAuthGuard, PrivilegesGuard)
export class PaymentsController {
  constructor(private readonly paymentsService: PaymentsService) {}

  @Get('methods')
  findAllMethods() {
    return this.paymentsService.findAllMethods();
  }

  @Get('methods/:code')
  findMethodByCode(@Param('code', ParseIntPipe) code: number) {
    return this.paymentsService.findMethodByCode(code);
  }

  @Get('types')
  findAllTypes() {
    return this.paymentsService.findAllTypes();
  }

  @Get('types/:code')
  findTypeByCode(@Param('code', ParseIntPipe) code: number) {
    return this.paymentsService.findTypeByCode(code);
  }
}
