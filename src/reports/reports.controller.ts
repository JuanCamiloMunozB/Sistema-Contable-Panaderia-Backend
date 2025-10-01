import { Controller, Get, ParseIntPipe, Query, Res, UseGuards } from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOkResponse,
  ApiOperation,
  ApiProduces,
  ApiQuery,
  ApiTags,
} from '@nestjs/swagger';
import type { Response } from 'express';
import { RequirePrivileges } from '../common/decorators/require-privileges.decorator';
import { PrivilegesGuard } from '../core/auth/guards/privileges.guard';
import { ExcelService } from '../excel/excel.service';
import { SupabaseAuthGuard } from '../supabase/guards/supabase-auth.guard';
import { DailyExportQueryDto } from './dto/daily-export-options.dto';
import { MonthlyExportQueryDto } from './dto/monthly-export-options.dto';
import { ReportsService } from './reports.service';

@ApiTags('reports')
@ApiBearerAuth('bearer')
@Controller('reports')
@UseGuards(SupabaseAuthGuard, PrivilegesGuard)
export class ReportsController {
  constructor(
    private readonly reportsService: ReportsService,
    private readonly excelService: ExcelService
  ) {}

  @Get('daily')
  @RequirePrivileges('VIEW_REPORTS')
  @ApiOperation({ summary: 'Resumen diario por fecha' })
  @ApiQuery({ name: 'date', required: false, description: 'YYYY-MM-DD' })
  @ApiOkResponse({ description: 'DailySummary' })
  getDailySummary(@Query('date') date?: string) {
    const targetDate = date ?? new Date().toISOString().slice(0, 10);
    return this.reportsService.getOrCreateDailySummary(targetDate);
  }

  @Get('daily/export')
  @RequirePrivileges('EXPORT_REPORTS')
  @ApiOperation({ summary: 'Exportar resumen diario a Excel' })
  @ApiQuery({ name: 'date', required: false, description: 'YYYY-MM-DD' })
  @ApiQuery({ name: 'includeDetails', required: false, type: Boolean })
  @ApiQuery({ name: 'includeHeaders', required: false, type: Boolean })
  @ApiQuery({ name: 'sheetName', required: false, type: String })
  @ApiQuery({ name: 'formatVersion', required: false, type: String })
  @ApiProduces('application/vnd.openxmlformats-officedocument.spreadsheetml.sheet')
  @ApiOkResponse({ description: 'Archivo Excel (.xlsx) devuelto como attachment' })
  async exportDailySummary(@Res() res: Response, @Query() query?: DailyExportQueryDto) {
    const targetDate = query?.date ?? new Date().toISOString().slice(0, 10);
    const dailySummary = await this.reportsService.getOrCreateDailySummary(targetDate);
    const buffer = this.excelService.exportSummaryToExcel(dailySummary, query);
    res.set({
      'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'Content-Disposition': `attachment; filename="daily-report-${targetDate}.xlsx"`,
    });
    res.send(buffer);
  }

  @Get('monthly')
  @RequirePrivileges('VIEW_REPORTS')
  @ApiOperation({ summary: 'Reporte mensual' })
  @ApiQuery({ name: 'year', required: false, type: Number })
  @ApiQuery({ name: 'month', required: false, type: Number, description: '1-12' })
  @ApiOkResponse({ description: 'MonthlyReport' })
  getMonthlyReport(
    @Query('year', ParseIntPipe) year?: number,
    @Query('month', ParseIntPipe) month?: number
  ) {
    const now = new Date();
    const targetYear = year ?? now.getFullYear();
    const targetMonth = month ?? now.getMonth() + 1;
    return this.reportsService.getMonthlyReport(targetYear, targetMonth);
  }

  @Get('monthly/export')
  @RequirePrivileges('EXPORT_REPORTS')
  @ApiOperation({ summary: 'Exportar reporte mensual a Excel' })
  @ApiQuery({ name: 'year', required: false, type: Number })
  @ApiQuery({ name: 'month', required: false, type: Number, description: '1-12' })
  @ApiQuery({ name: 'includeDetails', required: false, type: Boolean })
  @ApiQuery({ name: 'includeHeaders', required: false, type: Boolean })
  @ApiQuery({ name: 'sheetName', required: false, type: String })
  @ApiQuery({ name: 'formatVersion', required: false, type: String })
  @ApiProduces('application/vnd.openxmlformats-officedocument.spreadsheetml.sheet')
  @ApiOkResponse({ description: 'Archivo Excel (.xlsx) devuelto como attachment' })
  async exportMonthlyReport(@Res() res: Response, @Query() query: MonthlyExportQueryDto) {
    const now = new Date();
    const targetYear = query?.year ?? now.getFullYear();
    const targetMonth = query?.month ?? now.getMonth() + 1;
    const monthlyReport = await this.reportsService.getMonthlyReport(targetYear, targetMonth);
    const { includeDetails, includeHeaders, sheetName, formatVersion } = query ?? {};
    const buffer = this.excelService.exportMonthlyReportToExcel(monthlyReport, {
      includeDetails,
      includeHeaders,
      sheetName,
      formatVersion,
    });
    res.set({
      'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'Content-Disposition': `attachment; filename="monthly-report-${targetYear}-${targetMonth}.xlsx"`,
    });
    res.send(buffer);
  }
}
