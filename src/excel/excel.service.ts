import { Injectable } from '@nestjs/common';
import * as XLSX from 'xlsx';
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
    throw new Error('Not implemented');
  }

  /**
   * Processes an uploaded Excel buffer and returns a parsed structure suitable to create summaries
   * @param fileBuffer Buffer
   * @returns Promise<ExcelProcessResultDto>
   */
  processUploadedExcel(fileBuffer: Buffer): Promise<ExcelProcessResultDto> {
    return Promise.reject(new Error('Not implemented'));
  }

  /**
   * Validates the uploaded Excel (structure, required columns, types) and returns validation results
   * @param fileBuffer Buffer
   * @returns Promise<ExcelValidationResultDto>
   */
  validateExcel(fileBuffer: Buffer): Promise<ExcelValidationResultDto> {
    return Promise.reject(new Error('Not implemented'));
  }
}
