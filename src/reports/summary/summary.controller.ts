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
} from '@nestjs/common';
import { PaginationDto } from '../../common/dto/pagination.dto';
import { CreateReportDto } from './dto/create-daily-summary.dto';
import { ReportFilterDto } from './dto/report-filter.dto';
import { UpdateReportDto } from './dto/update-daily-summary.dto';
import { SummaryService } from './summary.service';

@Controller('reports')
export class ReportsController {
  constructor(private readonly reportsService: SummaryService) {}

  @Post()
  create(@Body() createReportDto: CreateReportDto) {
    // TODO: add auth guards
    return this.reportsService.create(createReportDto);
  }

  @Get()
  findAll(@Query() filter: ReportFilterDto, @Query() pagination: PaginationDto) {
    // TODO: add auth guards
    return this.reportsService.findAll(filter, pagination);
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    // TODO: add auth guards
    return this.reportsService.findOne(id);
  }

  @Put(':id')
  update(@Param('id', ParseIntPipe) id: number, @Body() updateReportDto: UpdateReportDto) {
    // TODO: add auth guards
    return this.reportsService.update(id, updateReportDto);
  }

  @Delete(':id')
  remove(@Param('id', ParseIntPipe) id: number) {
    // TODO: add auth guards
    return this.reportsService.remove(id);
  }

  @Get(':id/export')
  async exportReport(@Param('id', ParseIntPipe) id: number) {
    // TODO: add auth guards
    const buffer = await this.reportsService.exportReportToExcel(id);
    return buffer;
  }

  @Get('summary')
  getDailySummary(@Query('date') date: string) {
    // TODO: add auth guards
    return this.reportsService.getDailySummary(date);
  }

  @Post(':id/recalculate')
  recalculateReport(@Param('id', ParseIntPipe) id: number) {
    // TODO: add auth guards
    return this.reportsService.recalculateReport(id);
  }
}
