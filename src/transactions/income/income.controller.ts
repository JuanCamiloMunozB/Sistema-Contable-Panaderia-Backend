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
import { CreateIncomeDto } from './dto/create-income.dto';
import { IncomeFilterDto } from './dto/income-filter.dto';
import { UpdateIncomeDto } from './dto/update-income.dto';
import { IncomeService } from './income.service';

@Controller('income')
@UseGuards(SupabaseAuthGuard, PrivilegesGuard)
export class IncomeController {
  constructor(private readonly incomeService: IncomeService) {}

  @Post()
  @RequirePrivileges('CREATE_TRANSACTIONS')
  create(@Body() createIncomeDto: CreateIncomeDto, @CurrentUser() user: { id: number }) {
    return this.incomeService.create(createIncomeDto, user.id);
  }

  @Get()
  @RequirePrivileges('VIEW_ALL_TRANSACTIONS')
  findAll(@Query() filter: IncomeFilterDto) {
    return this.incomeService.findAll(filter);
  }

  @Get('totals')
  @RequirePrivileges('VIEW_ALL_TRANSACTIONS')
  getTotals(@Query('date') dateString: string) {
    // Convert string to Date object and validate
    const date = new Date(dateString);
    if (isNaN(date.getTime())) {
      throw new BadRequestException('Invalid date format. Use YYYY-MM-DD format.');
    }

    return this.incomeService.summarizeIncomesForDate(date);
  }

  @Get(':id')
  @RequirePrivileges('VIEW_OWN_TRANSACTIONS', 'VIEW_ALL_TRANSACTIONS')
  async findOne(
    @Param('id', ParseIntPipe) id: number,
    @CurrentUser() user: { id: number; privileges: string[] }
  ) {
    const income = await this.incomeService.findOne(id);

    // If the user has 'VIEW_ALL_TRANSACTIONS' privilege, they can access any income
    if (user.privileges.includes('VIEW_ALL_TRANSACTIONS')) {
      return income;
    }

    // Otherwise, ensure the user can only access their own incomes
    if (income.user.id !== user.id) {
      throw new BadRequestException('You do not have permission to view this income.');
    }

    return income;
  }

  @Put(':id')
  @RequirePrivileges('EDIT_TRANSACTIONS')
  update(@Param('id', ParseIntPipe) id: number, @Body() updateIncomeDto: UpdateIncomeDto) {
    return this.incomeService.update(id, updateIncomeDto);
  }

  @Delete(':id')
  @RequirePrivileges('DELETE_TRANSACTIONS')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.incomeService.remove(id);
  }

  @Post('import')
  @RequirePrivileges('CREATE_TRANSACTIONS')
  @UseInterceptors(FileInterceptor('file'))
  import(@UploadedFile() file: Express.Multer.File, @CurrentUser() user: { id: number }) {
    return this.incomeService.importFromExcel(file?.buffer, user.id);
  }
}
