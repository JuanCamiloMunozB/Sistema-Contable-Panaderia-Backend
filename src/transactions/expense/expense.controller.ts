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
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { RequirePrivileges } from '../../common/decorators/require-privileges.decorator';
import { PrivilegesGuard } from '../../core/auth/guards/privileges.guard';
import { SupabaseAuthGuard } from '../../supabase/guards/supabase-auth.guard';
import { CreateExpenseDto } from './dto/create-expense.dto';
import { ExpenseFilterDto } from './dto/expense-filter.dto';
import { UpdateExpenseDto } from './dto/update-expense.dto';
import { ExpenseService } from './expense.service';

@Controller('expense')
@UseGuards(SupabaseAuthGuard, PrivilegesGuard)
export class ExpenseController {
  constructor(private readonly expenseService: ExpenseService) {}

  @Post()
  @RequirePrivileges('CREATE_TRANSACTIONS')
  create(@Body() createExpenseDto: CreateExpenseDto, @CurrentUser() user: { id: number }) {
    return this.expenseService.create(createExpenseDto, user.id);
  }

  @Get()
  @RequirePrivileges('VIEW_ALL_TRANSACTIONS')
  findAll(@Query() filter: ExpenseFilterDto) {
    return this.expenseService.findAll(filter);
  }

  @Get('totals')
  @RequirePrivileges('VIEW_ALL_TRANSACTIONS')
  getTotals(@Query('date') dateString: string) {
    // Convert string to Date object and validate
    const date = new Date(dateString);
    if (isNaN(date.getTime())) {
      throw new BadRequestException('Invalid date format. Use YYYY-MM-DD format.');
    }

    return this.expenseService.summarizeExpensesForDate(date);
  }

  @Get(':id')
  @RequirePrivileges('VIEW_OWN_TRANSACTIONS', 'VIEW_ALL_TRANSACTIONS')
  async findOne(
    @Param('id', ParseIntPipe) id: number,
    @CurrentUser() user: { id: number; privileges: string[] }
  ) {
    const expense = await this.expenseService.findOne(id);

    // If the user has 'VIEW_ALL_TRANSACTIONS' privilege, they can access any expense
    if (user.privileges.includes('VIEW_ALL_TRANSACTIONS')) {
      return expense;
    }

    // Otherwise, ensure the user can only access their own expenses
    if (expense.user.id !== user.id) {
      throw new BadRequestException('You do not have permission to view this expense.');
    }
  }

  @Put(':id')
  @RequirePrivileges('EDIT_TRANSACTIONS')
  update(@Param('id', ParseIntPipe) id: number, @Body() updateExpenseDto: UpdateExpenseDto) {
    return this.expenseService.update(id, updateExpenseDto);
  }

  @Delete(':id')
  @RequirePrivileges('DELETE_TRANSACTIONS')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.expenseService.remove(id);
  }

  @Post('import')
  @RequirePrivileges('CREATE_TRANSACTIONS')
  @UseInterceptors(FileInterceptor('file'))
  import(@UploadedFile() file: Express.Multer.File, @CurrentUser() user: { id: number }) {
    return this.expenseService.importFromExcel(file?.buffer, user.id);
  }
}
