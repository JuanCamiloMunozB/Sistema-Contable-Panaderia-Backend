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
import { CreateIncomeDto } from './dto/create-income.dto';
import { IncomeFilterDto } from './dto/income-filter.dto';
import { UpdateIncomeDto } from './dto/update-income.dto';
import { IncomeService } from './income.service';

@Controller('income')
export class IncomeController {
  constructor(private readonly incomeService: IncomeService) {}

  @Post()
  create(@Body() createIncomeDto: CreateIncomeDto) {
    // TODO: add auth guards
    return this.incomeService.create(createIncomeDto);
  }

  @Get()
  findAll(@Query() filter: IncomeFilterDto, @Query() pagination: PaginationDto, @Req() req: any) {
    // TODO: add auth guards and get user from request
    const requesterId = req.user?.id || 1; // temporary fallback
    return this.incomeService.findAll(filter, pagination, requesterId);
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    // TODO: add auth guards
    return this.incomeService.findOne(id);
  }

  @Put(':id')
  update(@Param('id', ParseIntPipe) id: number, @Body() updateIncomeDto: UpdateIncomeDto) {
    // TODO: add auth guards
    return this.incomeService.update(id, updateIncomeDto);
  }

  @Delete(':id')
  remove(@Param('id', ParseIntPipe) id: number) {
    // TODO: add auth guards
    return this.incomeService.remove(id);
  }

  @Post('import')
  @UseInterceptors(FileInterceptor('file'))
  import(@UploadedFile() file: any, @Req() req: any) {
    // TODO: add auth guards and get user from request
    const performedById = req.user?.id || 1; // temporary fallback
    return this.incomeService.importFromExcel(file?.buffer, performedById);
  }

  @Get('totals')
  getTotals(@Query('date') date: string) {
    // TODO: add auth guards
    return this.incomeService.summarizeTotalsForDate(date);
  }
}
