import { Controller, Get, Param, ParseIntPipe } from '@nestjs/common';
import { PaymentsService } from './payments.service';

@Controller('payments')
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
