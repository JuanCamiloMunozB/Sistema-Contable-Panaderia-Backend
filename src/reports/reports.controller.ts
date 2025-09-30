import { Controller, Get, ParseIntPipe, Query, Res, UseGuards } from '@nestjs/common';
import type { Response } from 'express';
import { RequirePrivileges } from '../common/decorators/require-privileges.decorator';
import { PrivilegesGuard } from '../core/auth/guards/privileges.guard';
import { ExcelService } from '../excel/excel.service';
import { SupabaseAuthGuard } from '../supabase/guards/supabase-auth.guard';
import { DailyExportQueryDto } from './dto/daily-export-options.dto';
import { MonthlyExportQueryDto } from './dto/monthly-export-options.dto';
import { ReportsService } from './reports.service';

@Controller('reports')
@UseGuards(SupabaseAuthGuard, PrivilegesGuard)
export class ReportsController {
  constructor(
    private readonly reportsService: ReportsService,
    private readonly excelService: ExcelService
  ) {}

  @Get('daily')
  @RequirePrivileges('VIEW_REPORTS')
  getDailySummary(@Query('date') date?: string) {
    const targetDate = date ?? new Date().toISOString().slice(0, 10);
    return this.reportsService.getOrCreateDailySummary(targetDate);
  }

  @Get('daily/export')
  @RequirePrivileges('EXPORT_REPORTS')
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
  getMonthlyReport(
    @Query('year', ParseIntPipe) year?: number,
    @Query('month', ParseIntPipe) month?: number
  ) {
    const now = new Date();
    const targetYear = year ?? now.getFullYear();
    const targetMonth = month ?? now.getMonth() + 1; // 1–12
    return this.reportsService.getMonthlyReport(targetYear, targetMonth);
  }

  @Get('monthly/export')
  @RequirePrivileges('EXPORT_REPORTS')
  async exportMonthlyReport(@Res() res: Response, @Query() query: MonthlyExportQueryDto) {
    const now = new Date();
    const targetYear = query?.year ?? now.getFullYear();
    const targetMonth = query?.month ?? now.getMonth() + 1;

    // Genera el reporte con año/mes
    const monthlyReport = await this.reportsService.getMonthlyReport(targetYear, targetMonth);

    // Pasa SOLO las opciones de Excel válidas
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
