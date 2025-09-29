import { Injectable } from '@nestjs/common';
import { DailySummary } from '../reports/entities/daily-summary.entity';
import { MonthlyReport } from '../reports/types/monthly-report.type';
import { ExcelExportOptionsDto } from './dto/excel-export-options.dto';
import { ExcelProcessResultDto } from './dto/excel-process-result.dto';
import { ExcelValidationResultDto } from './dto/excel-validation-result.dto';

@Injectable()
export class ExcelService {
  /**
   * Exports a single DailySummary (report) to an Excel Buffer
   * @param summary DailySummary
   * @param incomes_transactions Income[]
   * @param expenses_transactions Expense[]
   * @param options ExcelExportOptionsDto (optional)
   * @returns Promise<Buffer>
   */
  async exportSummaryToExcel(
    summary: DailySummary,
    options?: ExcelExportOptionsDto
  ): Promise<Buffer> {
    throw new Error('Not implemented');
  }

  async exportMonthlyReportToExcel(
    monthlyReport: MonthlyReport,
    options?: ExcelExportOptionsDto
  ): Promise<Buffer> {
    throw new Error('Not implemented');
  }

  /**
   * Processes an uploaded Excel buffer and returns a parsed structure suitable to create summaries
   * @param fileBuffer Buffer
   * @returns Promise<ExcelProcessResultDto>
   */
  async processUploadedExcel(fileBuffer: Buffer): Promise<ExcelProcessResultDto> {
    throw new Error('Not implemented');
  }

  /**
   * Validates the uploaded Excel (structure, required columns, types) and returns validation results
   * @param fileBuffer Buffer
   * @returns Promise<ExcelValidationResultDto>
   */
  async validateExcel(fileBuffer: Buffer): Promise<ExcelValidationResultDto> {
    throw new Error('Not implemented');
  }
}
