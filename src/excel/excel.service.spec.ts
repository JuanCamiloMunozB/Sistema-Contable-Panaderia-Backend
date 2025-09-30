import { Test, TestingModule } from '@nestjs/testing';
import * as XLSX from 'xlsx';
import { ExpenseConcept } from '../catalogs/concepts/entities/expense-concept.entity';
import { IncomeConcept } from '../catalogs/concepts/entities/income-concept.entity';
import { PaymentMethod } from '../catalogs/payments/entities/payment-method.entity';
import { PaymentType } from '../catalogs/payments/entities/payment-type.entity';
import { User } from '../core/user/entities/user.entity';
import { DailySummary } from '../reports/entities/daily-summary.entity';
import { MonthlyReport } from '../reports/types/monthly-report.type';
import { Expense } from '../transactions/expense/entities/expense.entity';
import { Income } from '../transactions/income/entities/income.entity';
import { Person } from '../transactions/person/entities/person.entity';
import { ExcelExportOptionsDto } from './dto/excel-export-options.dto';
import { ExcelService } from './excel.service';

describe('ExcelService', () => {
  let service: ExcelService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [ExcelService],
    }).compile();

    service = module.get<ExcelService>(ExcelService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('exportSummaryToExcel', () => {
    let mockDailySummary: DailySummary;
    let mockIncome: Income;
    let mockExpense: Expense;
    let mockPerson: Person;
    let mockPaymentMethod: PaymentMethod;
    let mockPaymentType: PaymentType;
    let mockIncomeConcept: IncomeConcept;
    let mockExpenseConcept: ExpenseConcept;
    let mockUser: User;

    beforeEach(() => {
      // Create mock entities
      mockPerson = {
        id: 1,
        documentNumber: '12345678',
        name: 'John Doe',
        documentType: 'CC',
        incomes: [],
        expenses: [],
      } as Person;

      mockPaymentMethod = {
        id: 1,
        description: 'Cash',
        code: 1,
        incomes: [],
        expenses: [],
      } as PaymentMethod;

      mockPaymentType = {
        id: 1,
        code: 1,
        description: 'Contado',
        incomes: [],
        expenses: [],
      } as PaymentType;

      mockIncomeConcept = {
        id: 1,
        description: 'Sales',
        code: 1,
        incomes: [],
      } as IncomeConcept;

      mockExpenseConcept = {
        id: 1,
        description: 'Office Supplies',
        code: 1,
        expenses: [],
      } as ExpenseConcept;

      mockUser = {
        id: 1,
        name: 'Jane',
        lastName: 'Smith',
      } as User;

      mockIncome = {
        id: 1,
        value: 1000,
        additionalDetail: 'Test income',
        date: new Date('2023-10-15'),
        person: mockPerson,
        paymentMethod: mockPaymentMethod,
        paymentType: mockPaymentType,
        incomeConcept: mockIncomeConcept,
        user: mockUser,
      } as Income;

      mockExpense = {
        id: 1,
        value: 500,
        additionalDetail: 'Test expense',
        date: new Date('2023-10-15'),
        person: mockPerson,
        paymentMethod: mockPaymentMethod,
        paymentType: mockPaymentType,
        expenseConcept: mockExpenseConcept,
        user: mockUser,
      } as Expense;

      mockDailySummary = {
        id: 1,
        date: new Date('2023-10-15'),
        initialBalance: 500,
        totalCashSales: 800,
        totalCreditSales: 200,
        totalIncome: 1000,
        totalExpenses: 500,
        finalBalance: 1000,
        totalProfit: 500,
        incomes: [mockIncome],
        expenses: [mockExpense],
      } as DailySummary;
    });

    it('should export daily summary to Excel buffer', () => {
      const result = service.exportSummaryToExcel(mockDailySummary);

      expect(result).toBeInstanceOf(Buffer);
      expect(result.length).toBeGreaterThan(0);
    });

    it('should export daily summary with default options', () => {
      const result = service.exportSummaryToExcel(mockDailySummary);

      // Verify the buffer can be read as a valid Excel file
      const workbook = XLSX.read(result, { type: 'buffer' });
      expect(workbook.SheetNames).toContain('Daily Summary Report');
      expect(workbook.SheetNames).toContain('Daily Incomes');
      expect(workbook.SheetNames).toContain('Daily Expenses');
    });

    it('should export daily summary with custom options', () => {
      const options: ExcelExportOptionsDto = {
        includeDetails: false,
        includeHeaders: false,
      };

      const result = service.exportSummaryToExcel(mockDailySummary, options);

      const workbook = XLSX.read(result, { type: 'buffer' });
      expect(workbook.SheetNames).toContain('Daily Summary Report');
      // Should not include detail sheets when includeDetails is false
      expect(workbook.SheetNames).not.toContain('Daily Incomes');
      expect(workbook.SheetNames).not.toContain('Daily Expenses');
    });

    it('should handle date as string', () => {
      const summaryWithStringDate = {
        ...mockDailySummary,
        date: '2023-10-15' as unknown as Date,
      };

      const result = service.exportSummaryToExcel(summaryWithStringDate);
      expect(result).toBeInstanceOf(Buffer);
    });

    it('should handle empty incomes and expenses arrays', () => {
      const summaryWithoutTransactions = {
        ...mockDailySummary,
        incomes: [],
        expenses: [],
      };

      const result = service.exportSummaryToExcel(summaryWithoutTransactions);
      const workbook = XLSX.read(result, { type: 'buffer' });
      expect(workbook.SheetNames).toContain('Daily Summary Report');
      expect(workbook.SheetNames).not.toContain('Daily Incomes');
      expect(workbook.SheetNames).not.toContain('Daily Expenses');
    });

    it('should handle missing related entities gracefully', () => {
      const incomeWithoutRelations = {
        ...mockIncome,
        person: undefined,
        paymentMethod: undefined,
        paymentType: undefined,
        incomeConcept: undefined,
        user: undefined,
      } as unknown as Income;

      const summaryWithIncompleteData = {
        ...mockDailySummary,
        incomes: [incomeWithoutRelations],
        expenses: [],
      };

      const result = service.exportSummaryToExcel(summaryWithIncompleteData);
      expect(result).toBeInstanceOf(Buffer);
    });
  });

  describe('exportMonthlyReportToExcel', () => {
    /** Helper: lectura segura del workbook */
    const readWb = (buf: Buffer) => XLSX.read(buf, { type: 'buffer' });

    /** Helper: acceso seguro a celdas (evita no-unsafe-member-access) */
    const cellValue = (ws: XLSX.WorkSheet, addr: string): unknown => {
      const dict = ws as unknown as Record<string, { v?: unknown }>;
      return dict[addr]?.v;
    };

    /** Reporte base con mezcla de tipos de fecha para validar normalización */
    const baseMonthlyReport: MonthlyReport = {
      year: 2023,
      month: 10,
      totalIncome: 30000,
      totalExpenses: 15000,
      totalProfit: 15000,
      averageDailyIncome: 1000,
      averageDailyExpenses: 500,
      bestDay: { date: '2023-10-15', profit: 2000 },
      worstDay: { date: '2023-10-01', profit: 100 },
      dailyReports: [
        {
          date: new Date('2023-10-01'),
          initialBalance: 0,
          totalCashSales: 100,
          totalCreditSales: 0,
          totalIncome: 100,
          totalExpenses: 0,
          finalBalance: 100,
          totalProfit: 100,
          incomes: [],
          expenses: [],
          id: 0,
        } as unknown as DailySummary,
        {
          date: '2023-10-15' as unknown as Date,
          initialBalance: 100,
          totalCashSales: 500,
          totalCreditSales: 200,
          totalIncome: 700,
          totalExpenses: 300,
          finalBalance: 500,
          totalProfit: 400,
          incomes: [],
          expenses: [],
          id: 0,
        } as unknown as DailySummary,
        {
          date: new Date('2023-10-20').getTime() as unknown as Date,
          initialBalance: 500,
          totalCashSales: 800,
          totalCreditSales: 100,
          totalIncome: 900,
          totalExpenses: 450,
          finalBalance: 950,
          totalProfit: 450,
          incomes: [],
          expenses: [],
          id: 0,
        } as unknown as DailySummary,
      ],
    };

    it('should export monthly report to a non-empty Excel buffer', () => {
      const buf = service.exportMonthlyReportToExcel(baseMonthlyReport);
      expect(buf).toBeInstanceOf(Buffer);
      expect(buf.length).toBeGreaterThan(0);

      const wb = readWb(buf);
      expect(Array.isArray(wb.SheetNames)).toBe(true);
      expect(wb.SheetNames).toContain('Monthly Summary');
      // por defecto includeDetails=true ⇒ incluye Daily Reports
      expect(wb.SheetNames).toContain('Daily Reports');
    });

    it('should create "Monthly Summary" with key totals and metadata', () => {
      const buf = service.exportMonthlyReportToExcel(baseMonthlyReport);
      const wb = readWb(buf);
      const ws = wb.Sheets['Monthly Summary'];
      expect(ws).toBeDefined();

      // A1=label, B1=valor (A1 notation)
      expect(cellValue(ws, 'A1')).toBe('Year');
      expect(cellValue(ws, 'B1')).toBe(2023);

      expect(cellValue(ws, 'A2')).toBe('Month');
      expect(cellValue(ws, 'B2')).toBe(10);

      expect(cellValue(ws, 'A3')).toBe('Total Income');
      expect(cellValue(ws, 'B3')).toBe(30000);

      expect(cellValue(ws, 'A4')).toBe('Total Expenses');
      expect(cellValue(ws, 'B4')).toBe(15000);

      expect(cellValue(ws, 'A5')).toBe('Total Profit');
      expect(cellValue(ws, 'B5')).toBe(15000);

      expect(cellValue(ws, 'A8')).toBe('Best Day (date)');
      expect(cellValue(ws, 'B8')).toBe('2023-10-15');
    });

    it('should include "Daily Reports" sheet by default with headers', () => {
      const buf = service.exportMonthlyReportToExcel(baseMonthlyReport);
      const wb = readWb(buf);
      const ws = wb.Sheets['Daily Reports'];
      expect(ws).toBeDefined();

      // Con includeHeaders=true (por defecto), A1 debe ser "Date"
      expect(cellValue(ws, 'A1')).toBe('Date');

      // Filas con fechas normalizadas
      expect(cellValue(ws, 'A2')).toBe('2023-10-01');
      expect(cellValue(ws, 'A3')).toBe('2023-10-15');
      expect(cellValue(ws, 'A4')).toBe('2023-10-20');
    });

    it('should omit "Daily Reports" sheet when includeDetails=false', () => {
      const buf = service.exportMonthlyReportToExcel(baseMonthlyReport, {
        includeDetails: false,
      });
      const wb = readWb(buf);
      expect(wb.SheetNames).toContain('Monthly Summary');
      expect(wb.SheetNames).not.toContain('Daily Reports');
    });

    it('should write details without header row when includeHeaders=false', () => {
      const buf = service.exportMonthlyReportToExcel(baseMonthlyReport, {
        includeDetails: true,
        includeHeaders: false,
      });
      const wb = readWb(buf);
      const ws = wb.Sheets['Daily Reports'];
      expect(ws).toBeDefined();

      // Si no hay headers, A1 debe ser la primera fecha, no "Date"
      expect(cellValue(ws, 'A1')).toBe('2023-10-01');
      // La segunda fila debe ser la segunda fecha
      expect(cellValue(ws, 'A2')).toBe('2023-10-15');
    });

    it('should handle empty dailyReports by creating only "Monthly Summary"', () => {
      const emptyReport: MonthlyReport = { ...baseMonthlyReport, dailyReports: [] };
      const buf = service.exportMonthlyReportToExcel(emptyReport);
      const wb = readWb(buf);
      expect(wb.SheetNames).toContain('Monthly Summary');
      expect(wb.SheetNames).not.toContain('Daily Reports');
    });
  });

  describe('validateExcel', () => {
    it('should throw not implemented error', async () => {
      const buffer = Buffer.from('test');
      await expect(service.validateExcel(buffer)).rejects.toThrow('Not implemented');
    });
  });
});
