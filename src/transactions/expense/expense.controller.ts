import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Post,
  Put,
  Query,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { CurrentUser } from 'src/common/decorators/current-user.decorator';
import { RequirePrivileges } from 'src/common/decorators/require-privileges.decorator';
import { PrivilegesGuard } from 'src/core/auth/guards/privileges.guard';
import { SupabaseAuthGuard } from 'src/supabase/guards/supabase-auth.guard';
import { PaginationDto } from '../../common/dto/pagination.dto';
import { CreateExpenseDto } from './dto/create-expense.dto';
import { ExpenseFilterDto } from './dto/expense-filter.dto';
import { UpdateExpenseDto } from './dto/update-expense.dto';
import { ExpenseService } from './expense.service';

@Controller('expense')
@UseGuards(SupabaseAuthGuard, PrivilegesGuard)
@RequirePrivileges('MANAGE_TRANSACTIONS')
export class ExpenseController {
  constructor(private readonly expenseService: ExpenseService) {}

  @Post()
  create(@Body() createExpenseDto: CreateExpenseDto, @CurrentUser() user: { id: number }) {
    return this.expenseService.create(createExpenseDto, user.id);
  }

  @Get()
  findAll(@Query() filter: ExpenseFilterDto, @Query() pagination: PaginationDto) {
    return this.expenseService.findAll(filter, pagination);
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.expenseService.findOne(id);
  }

  @Put(':id')
  update(@Param('id', ParseIntPipe) id: number, @Body() updateExpenseDto: UpdateExpenseDto) {
    return this.expenseService.update(id, updateExpenseDto);
  }

  @Delete(':id')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.expenseService.remove(id);
  }

  @Post('import')
  @UseInterceptors(FileInterceptor('file'))
  import(@UploadedFile() file: Express.Multer.File, @CurrentUser() user: { id: number }) {
    return this.expenseService.importFromExcel(file?.buffer, user.id);
  }

  @Get('totals')
  getTotals(@Query('date') dateString: string) {
    // Convert string to Date object and validate
    const date = new Date(dateString);
    if (isNaN(date.getTime())) {
      throw new BadRequestException('Invalid date format. Use YYYY-MM-DD format.');
    }

    return this.expenseService.summarizeExpensesForDate(date);
  }
}
