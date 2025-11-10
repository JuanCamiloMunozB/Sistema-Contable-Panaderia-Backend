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
import { CreateIncomeDto } from './dto/create-income.dto';
import { IncomeFilterDto } from './dto/income-filter.dto';
import { UpdateIncomeDto } from './dto/update-income.dto';
import { IncomeService } from './income.service';

@ApiTags('incomes')
@ApiBearerAuth('bearer')
@ApiUnauthorizedResponse({ description: 'Missing/invalid token' })
@Controller('income')
@UseGuards(SupabaseAuthGuard, PrivilegesGuard)
export class IncomeController {
  constructor(private readonly incomeService: IncomeService) {}

  @Post()
  @RequirePrivileges('CREATE_TRANSACTIONS')
  @ApiOperation({ summary: 'Crear ingreso' })
  @ApiCreatedResponse({ description: 'Ingreso creado' })
  @ApiBody({ type: CreateIncomeDto })
  create(@Body() createIncomeDto: CreateIncomeDto, @CurrentUser() user: { id: number }) {
    return this.incomeService.create(createIncomeDto, user.id);
  }

  @Get()
  @RequirePrivileges('VIEW_OWN_TRANSACTIONS')
  @ApiOperation({ summary: 'Listar ingresos (con filtros/paginación)' })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'size', required: false, type: Number })
  @ApiOkResponse({ description: 'Lista de ingresos' })
  findAll(
    @Query() filter: IncomeFilterDto,
    @CurrentUser() user: { id: number; privileges: string[] }
  ) {
    if (!user.privileges.includes('VIEW_ALL_TRANSACTIONS')) {
      filter.userId = user.id;
    }
    return this.incomeService.findAll(filter);
  }

  @Get('totals')
  @RequirePrivileges('VIEW_ALL_TRANSACTIONS')
  @ApiOperation({ summary: 'Obtener totales de ingresos en una fecha' })
  @ApiQuery({ name: 'date', required: true, type: String, description: 'YYYY-MM-DD' })
  @ApiOkResponse({ description: 'Totales de ingresos para la fecha' })
  @ApiBadRequestResponse({ description: 'Invalid date format' })
  getTotals(@Query('date') dateString: string) {
    const [year, month, day] = dateString.split('-').map(Number);
    const date = new Date(year, month - 1, day);
    if (isNaN(date.getTime())) {
      throw new BadRequestException('Invalid date format. Use YYYY-MM-DD format.');
    }
    return this.incomeService.summarizeIncomesForDate(date);
  }

  @Get(':id')
  @RequirePrivileges('VIEW_OWN_TRANSACTIONS', 'VIEW_ALL_TRANSACTIONS')
  @ApiOperation({ summary: 'Obtener ingreso por id' })
  @ApiParam({ name: 'id', type: Number })
  @ApiOkResponse({ description: 'Detalle del ingreso' })
  async findOne(
    @Param('id', ParseIntPipe) id: number,
    @CurrentUser() user: { id: number; privileges: string[] }
  ) {
    const income = await this.incomeService.findOne(id);
    if (user.privileges.includes('VIEW_ALL_TRANSACTIONS')) {
      return income;
    }
    if (income.user.id !== user.id) {
      throw new BadRequestException('You do not have permission to view this income.');
    }
    return income;
  }

  @Put(':id')
  @RequirePrivileges('EDIT_TRANSACTIONS')
  @ApiOperation({ summary: 'Actualizar ingreso' })
  @ApiParam({ name: 'id', type: Number })
  @ApiOkResponse({ description: 'Ingreso actualizado' })
  @ApiBody({ type: UpdateIncomeDto })
  update(@Param('id', ParseIntPipe) id: number, @Body() updateIncomeDto: UpdateIncomeDto) {
    return this.incomeService.update(id, updateIncomeDto);
  }

  @Delete(':id')
  @RequirePrivileges('DELETE_TRANSACTIONS')
  @ApiOperation({ summary: 'Eliminar ingreso' })
  @ApiParam({ name: 'id', type: Number })
  @ApiOkResponse({ description: 'Ingreso eliminado' })
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.incomeService.remove(id);
  }

  @Post('import')
  @RequirePrivileges('CREATE_TRANSACTIONS')
  @UseInterceptors(FileInterceptor('file'))
  @ApiOperation({ summary: 'Importar ingresos desde Excel' })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: { file: { type: 'string', format: 'binary' } },
    },
  })
  @ApiOkResponse({ description: 'Resultado de importación' })
  import(@UploadedFile() file: Express.Multer.File, @CurrentUser() user: { id: number }) {
    return this.incomeService.importFromExcel(file?.buffer, user.id);
  }
}
