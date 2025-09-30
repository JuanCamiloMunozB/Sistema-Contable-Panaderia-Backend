import { Test, TestingModule } from '@nestjs/testing';
import * as XLSX from 'xlsx';
import { ExpenseConcept } from '../catalogs/concepts/entities/expense-concept.entity';
import { IncomeConcept } from '../catalogs/concepts/entities/income-concept.entity';
import { PaymentMethod } from '../catalogs/payments/entities/payment-method.entity';
import { PaymentType } from '../catalogs/payments/entities/payment-type.entity';
import { User } from '../core/user/entities/user.entity';
import { DailySummary } from '../reports/entities/daily-summary.entity';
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
    it('should throw not implemented error', () => {
      const monthlyReport = {} as unknown;
      // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
      expect(() => service.exportMonthlyReportToExcel(monthlyReport as any)).toThrow(
        'Not implemented'
      );
    });
  });

  describe('processUploadedExcel', () => {
    it('should throw not implemented error', async () => {
      const buffer = Buffer.from('test');
      await expect(service.processUploadedExcel(buffer)).rejects.toThrow('Not implemented');
    });
  });

  describe('validateExcel', () => {
    it('should throw not implemented error', async () => {
      const buffer = Buffer.from('test');
      await expect(service.validateExcel(buffer)).rejects.toThrow('Not implemented');
    });
  });
});
