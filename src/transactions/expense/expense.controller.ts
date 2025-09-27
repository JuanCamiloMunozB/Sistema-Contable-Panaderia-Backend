import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Post,
  Put,
  Query,
  Req,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { PaginationDto } from '../../common/dto/pagination.dto';
import { CreateExpenseDto } from './dto/create-expense.dto';
import { ExpenseFilterDto } from './dto/expense-filter.dto';
import { UpdateExpenseDto } from './dto/update-expense.dto';
import { ExpenseService } from './expense.service';

@Controller('expense')
export class ExpenseController {
  constructor(private readonly expenseService: ExpenseService) {}

  @Post()
  create(@Body() createExpenseDto: CreateExpenseDto) {
    // TODO: add auth guards
    return this.expenseService.create(createExpenseDto);
  }

  @Get()
  findAll(@Query() filter: ExpenseFilterDto, @Query() pagination: PaginationDto, @Req() req: any) {
    // TODO: add auth guards and get user from request
    const requesterId = req.user?.id || 1; // temporary fallback
    return this.expenseService.findAll(filter, pagination, requesterId);
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    // TODO: add auth guards
    return this.expenseService.findOne(id);
  }

  @Put(':id')
  update(@Param('id', ParseIntPipe) id: number, @Body() updateExpenseDto: UpdateExpenseDto) {
    // TODO: add auth guards
    return this.expenseService.update(id, updateExpenseDto);
  }

  @Delete(':id')
  remove(@Param('id', ParseIntPipe) id: number) {
    // TODO: add auth guards
    return this.expenseService.remove(id);
  }

  @Post('import')
  @UseInterceptors(FileInterceptor('file'))
  import(@UploadedFile() file: any, @Req() req: any) {
    // TODO: add auth guards and get user from request
    const performedById = req.user?.id || 1; // temporary fallback
    return this.expenseService.importFromExcel(file?.buffer, performedById);
  }

  @Get('totals')
  getTotals(@Query('date') date: string) {
    // TODO: add auth guards
    return this.expenseService.summarizeExpensesForDate(date);
  }
}
