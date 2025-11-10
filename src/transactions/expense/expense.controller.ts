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
import {
  ApiBadRequestResponse,
  ApiBearerAuth,
  ApiBody,
  ApiConsumes,
  ApiCreatedResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiQuery,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { RequirePrivileges } from '../../common/decorators/require-privileges.decorator';
import { PrivilegesGuard } from '../../core/auth/guards/privileges.guard';
import { SupabaseAuthGuard } from '../../supabase/guards/supabase-auth.guard';
import { CreateExpenseDto } from './dto/create-expense.dto';
import { ExpenseFilterDto } from './dto/expense-filter.dto';
import { UpdateExpenseDto } from './dto/update-expense.dto';
import { ExpenseService } from './expense.service';

@ApiTags('expenses')
@ApiBearerAuth('bearer')
@ApiUnauthorizedResponse({ description: 'Missing/invalid token' })
@Controller('expense')
@UseGuards(SupabaseAuthGuard, PrivilegesGuard)
export class ExpenseController {
  constructor(private readonly expenseService: ExpenseService) {}

  @Post()
  @RequirePrivileges('CREATE_TRANSACTIONS')
  @ApiOperation({ summary: 'Crear gasto' })
  @ApiCreatedResponse({ description: 'Gasto creado' })
  @ApiBody({ type: CreateExpenseDto })
  create(@Body() createExpenseDto: CreateExpenseDto, @CurrentUser() user: { id: number }) {
    return this.expenseService.create(createExpenseDto, user.id);
  }

  @Get()
  @RequirePrivileges('VIEW_OWN_TRANSACTIONS')
  @ApiOperation({ summary: 'Listar gastos (con filtros/paginación)' })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'size', required: false, type: Number })
  @ApiOkResponse({ description: 'Lista de gastos' })
  findAll(
    @Query() filter: ExpenseFilterDto,
    @CurrentUser() user: { id: number; privileges: string[] }
  ) {
    if (!user.privileges.includes('VIEW_ALL_TRANSACTIONS')) {
      filter.userId = user.id;
    }
    return this.expenseService.findAll(filter);
  }

  @Get('totals')
  @RequirePrivileges('VIEW_ALL_TRANSACTIONS')
  @ApiOperation({ summary: 'Obtener totales de gastos en una fecha' })
  @ApiQuery({ name: 'date', required: true, type: String, description: 'YYYY-MM-DD' })
  @ApiOkResponse({ description: 'Totales de gastos para la fecha' })
  @ApiBadRequestResponse({ description: 'Invalid date format' })
  getTotals(@Query('date') dateString: string) {
    const [year, month, day] = dateString.split('-').map(Number);
    const date = new Date(year, month - 1, day);
    if (isNaN(date.getTime())) {
      throw new BadRequestException('Invalid date format. Use YYYY-MM-DD format.');
    }
    return this.expenseService.summarizeExpensesForDate(date);
  }

  @Get(':id')
  @RequirePrivileges('VIEW_OWN_TRANSACTIONS', 'VIEW_ALL_TRANSACTIONS')
  @ApiOperation({ summary: 'Obtener gasto por id' })
  @ApiParam({ name: 'id', type: Number })
  @ApiOkResponse({ description: 'Detalle del gasto' })
  async findOne(
    @Param('id', ParseIntPipe) id: number,
    @CurrentUser() user: { id: number; privileges: string[] }
  ) {
    const expense = await this.expenseService.findOne(id);
    if (user.privileges.includes('VIEW_ALL_TRANSACTIONS')) {
      return expense;
    }
    if (expense.user.id !== user.id) {
      throw new BadRequestException('You do not have permission to view this expense.');
    }
  }

  @Put(':id')
  @RequirePrivileges('EDIT_TRANSACTIONS')
  @ApiOperation({ summary: 'Actualizar gasto' })
  @ApiParam({ name: 'id', type: Number })
  @ApiOkResponse({ description: 'Gasto actualizado' })
  @ApiBody({ type: UpdateExpenseDto })
  update(@Param('id', ParseIntPipe) id: number, @Body() updateExpenseDto: UpdateExpenseDto) {
    return this.expenseService.update(id, updateExpenseDto);
  }

  @Delete(':id')
  @RequirePrivileges('DELETE_TRANSACTIONS')
  @ApiOperation({ summary: 'Eliminar gasto' })
  @ApiParam({ name: 'id', type: Number })
  @ApiOkResponse({ description: 'Gasto eliminado' })
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.expenseService.remove(id);
  }

  @Post('import')
  @RequirePrivileges('CREATE_TRANSACTIONS')
  @UseInterceptors(FileInterceptor('file'))
  @ApiOperation({ summary: 'Importar gastos desde Excel' })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: { file: { type: 'string', format: 'binary' } },
    },
  })
  @ApiOkResponse({ description: 'Resultado de importación' })
  import(@UploadedFile() file: Express.Multer.File, @CurrentUser() user: { id: number }) {
    return this.expenseService.importFromExcel(file?.buffer, user.id);
  }
}
