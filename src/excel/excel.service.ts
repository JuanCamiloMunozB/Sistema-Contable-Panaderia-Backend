import { Injectable } from '@nestjs/common';
import * as XLSX from 'xlsx';
import { DailySummary } from '../reports/entities/daily-summary.entity';
import { MonthlyReport } from '../reports/types/monthly-report.type';
import { ExcelExportOptionsDto } from './dto/excel-export-options.dto';
import { ExcelProcessResultDto } from './dto/excel-process-result.dto';
import { ExcelValidationResultDto } from './dto/excel-validation-result.dto';

@Injectable()
export class ExcelService {
  /** Normaliza fechas a 'YYYY-MM-DD' sin usar `any` */
  private formatDateCell(input: unknown): string {
    if (input instanceof Date && !isNaN(input.getTime())) {
      return input.toISOString().split('T')[0];
    }
    if (typeof input === 'string') {
      // Acepta 'YYYY-MM-DD' tal cual
      const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(input);
      if (m) return input;
      const d = new Date(input);
      return isNaN(d.getTime()) ? '' : d.toISOString().split('T')[0];
    }
    if (typeof input === 'number') {
      const d = new Date(input);
      return isNaN(d.getTime()) ? '' : d.toISOString().split('T')[0];
    }
    return '';
  }

  /**
   * Exports a single DailySummary (report) to an Excel Buffer
   * @param summary DailySummary
   * @param options ExcelExportOptionsDto (optional)
   * @returns Buffer
   */
  exportSummaryToExcel(summary: DailySummary, options?: ExcelExportOptionsDto): Buffer {
    const workbook = XLSX.utils.book_new();

    // Set default options
    const exportOptions = {
      includeDetails: options?.includeDetails ?? true,
      includeHeaders: options?.includeHeaders ?? true,
      ...options,
    };

    // 1. Create Daily Summary Report worksheet (Financial Summary as table)
    const summaryData = [
      [
        'Date',
        summary.date instanceof Date ? summary.date.toISOString().split('T')[0] : summary.date,
      ],
      ['Initial Balance', summary.initialBalance],
      ['Total Cash Sales', summary.totalCashSales],
      ['Total Credit Sales', summary.totalCreditSales],
      ['Total Income', summary.totalIncome],
      ['Total Expenses', summary.totalExpenses],
      ['Final Balance', summary.finalBalance],
      ['Total Profit', summary.totalProfit],
    ];

    const summaryWorksheet = XLSX.utils.aoa_to_sheet(summaryData);
    summaryWorksheet['!cols'] = [{ width: 20 }, { width: 15 }];
    XLSX.utils.book_append_sheet(workbook, summaryWorksheet, 'Daily Summary Report');

    // 2. Create Daily Incomes worksheet if there are incomes
    if (exportOptions.includeDetails && summary.incomes?.length) {
      const incomeHeaders = [
        'ID',
        'Value',
        'Additional Detail',
        'Date',
        'Person Document Number',
        'Person Name',
        'Payment Method',
        'Payment Type',
        'Income Concept',
        'User Name',
        'User Lastname',
      ];

      const incomeData = [incomeHeaders];

      for (const income of summary.incomes) {
        incomeData.push([
          income.id.toString(),
          income.value.toString(),
          income.additionalDetail || '',
          income.date instanceof Date ? income.date.toISOString().split('T')[0] : income.date,
          income.person?.documentNumber || '',
          income.person?.name || '',
          income.paymentMethod?.description || '',
          income.paymentType?.description || '',
          income.incomeConcept?.description || '',
          income.user?.name || '',
          income.user?.lastName || '',
        ]);
      }

      const incomeWorksheet = XLSX.utils.aoa_to_sheet(incomeData);
      incomeWorksheet['!cols'] = [
        { width: 10 }, // ID
        { width: 12 }, // Value
        { width: 25 }, // Additional Detail
        { width: 12 }, // Date
        { width: 20 }, // Person Document Number
        { width: 20 }, // Person Name
        { width: 18 }, // Payment Method
        { width: 15 }, // Payment Type
        { width: 20 }, // Income Concept
        { width: 15 }, // User Name
        { width: 15 }, // User Lastname
      ];
      XLSX.utils.book_append_sheet(workbook, incomeWorksheet, 'Daily Incomes');
    }

    // 3. Create Daily Expenses worksheet if there are expenses
    if (exportOptions.includeDetails && summary.expenses?.length) {
      const expenseHeaders = [
        'ID',
        'Value',
        'Additional Detail',
        'Date',
        'Person Document Number',
        'Person Name',
        'Payment Method',
        'Payment Type',
        'Expense Concept',
        'User Name',
        'User Lastname',
      ];

      const expenseData = [expenseHeaders];

      for (const expense of summary.expenses) {
        expenseData.push([
          expense.id.toString(),
          expense.value.toString(),
          expense.additionalDetail || '',
          expense.date instanceof Date ? expense.date.toISOString().split('T')[0] : expense.date,
          expense.person?.documentNumber || '',
          expense.person?.name || '',
          expense.paymentMethod?.description || '',
          expense.paymentType?.description || '',
          expense.expenseConcept?.description || '',
          expense.user?.name || '',
          expense.user?.lastName || '',
        ]);
      }

      const expenseWorksheet = XLSX.utils.aoa_to_sheet(expenseData);
      expenseWorksheet['!cols'] = [
        { width: 10 }, // ID
        { width: 12 }, // Value
        { width: 25 }, // Additional Detail
        { width: 12 }, // Date
        { width: 20 }, // Person Document Number
        { width: 20 }, // Person Name
        { width: 18 }, // Payment Method
        { width: 15 }, // Payment Type
        { width: 20 }, // Expense Concept
        { width: 15 }, // User Name
        { width: 15 }, // User Lastname
      ];
      XLSX.utils.book_append_sheet(workbook, expenseWorksheet, 'Daily Expenses');
    }

    // Generate buffer
    const buffer = XLSX.write(workbook, { type: 'buffer', bookType: 'xlsx' }) as Buffer;
    return buffer;
  }

  /**
   * Exports a MonthlyReport to an Excel Buffer
   * @param monthlyReport MonthlyReport
   * @param options ExcelExportOptionsDto (optional)
   * @returns Buffer
   */
  exportMonthlyReportToExcel(
    monthlyReport: MonthlyReport,
    options?: ExcelExportOptionsDto
  ): Buffer {
    const workbook = XLSX.utils.book_new();

    const exportOptions = {
      includeDetails: options?.includeDetails ?? true,
      includeHeaders: options?.includeHeaders ?? true,
      ...options,
    };

    const summaryRows: (string | number)[][] = [
      ['Year', monthlyReport.year],
      ['Month', monthlyReport.month],
      ['Total Income', monthlyReport.totalIncome],
      ['Total Expenses', monthlyReport.totalExpenses],
      ['Total Profit', monthlyReport.totalProfit],
      ['Average Daily Income', monthlyReport.averageDailyIncome],
      ['Average Daily Expenses', monthlyReport.averageDailyExpenses],
      ['Best Day (date)', monthlyReport.bestDay?.date || ''],
      ['Best Day (profit)', monthlyReport.bestDay?.profit ?? 0],
      ['Worst Day (date)', monthlyReport.worstDay?.date || ''],
      ['Worst Day (profit)', monthlyReport.worstDay?.profit ?? 0],
      ['Days Count', monthlyReport.dailyReports?.length ?? 0],
    ];
    const monthlySummaryWs = XLSX.utils.aoa_to_sheet(summaryRows);
    monthlySummaryWs['!cols'] = [{ width: 24 }, { width: 18 }];
    XLSX.utils.book_append_sheet(workbook, monthlySummaryWs, 'Monthly Summary');

    if (exportOptions.includeDetails && monthlyReport.dailyReports?.length) {
      const headers = [
        'Date',
        'Initial Balance',
        'Cash Sales',
        'Credit Sales',
        'Total Income',
        'Total Expenses',
        'Final Balance',
        'Total Profit',
      ];
      const detailRows: (string | number)[][] = exportOptions.includeHeaders ? [headers] : [];
      for (const d of monthlyReport.dailyReports) {
        const dateStr = this.formatDateCell((d as unknown as { date?: unknown }).date);
        const row: (string | number)[] = [
          dateStr,
          d.initialBalance ?? 0,
          d.totalCashSales ?? 0,
          d.totalCreditSales ?? 0,
          d.totalIncome ?? 0,
          d.totalExpenses ?? 0,
          d.finalBalance ?? 0,
          d.totalProfit ?? 0,
        ];
        detailRows.push(row);
      }
      const dailyWs = XLSX.utils.aoa_to_sheet(detailRows);
      dailyWs['!cols'] = [
        { width: 12 },
        { width: 16 },
        { width: 12 },
        { width: 13 },
        { width: 14 },
        { width: 15 },
        { width: 14 },
        { width: 13 },
      ];
      XLSX.utils.book_append_sheet(workbook, dailyWs, 'Daily Reports');
    }

    return XLSX.write(workbook, { type: 'buffer', bookType: 'xlsx' }) as Buffer;
  }

  /**
   * Processes an uploaded Excel buffer and returns a parsed structure suitable to create summaries
   * @param fileBuffer Buffer
   * @returns Promise<ExcelProcessResultDto>
   */
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  processUploadedExcel(_fileBuffer: Buffer): Promise<ExcelProcessResultDto> {
    return Promise.reject(new Error('Not implemented'));
  }

  /**
   * Validates the uploaded Excel (structure, required columns, types) and returns validation results
   * @param fileBuffer Buffer
   * @returns Promise<ExcelValidationResultDto>
   */
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  validateExcel(_fileBuffer: Buffer): Promise<ExcelValidationResultDto> {
    return Promise.reject(new Error('Not implemented'));
  }
}
