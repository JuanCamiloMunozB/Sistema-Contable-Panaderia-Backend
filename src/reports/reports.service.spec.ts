import { BadRequestException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Expense } from '../transactions/expense/entities/expense.entity';
import { ExpenseService } from '../transactions/expense/expense.service';
import { Income } from '../transactions/income/entities/income.entity';
import { IncomeService } from '../transactions/income/income.service';
import { DailySummary } from './entities/daily-summary.entity';
import { ReportsService } from './reports.service';

type MockType<T> = {
  [P in keyof T]?: jest.Mock<any, any>;
};

const repositoryMockFactory = (): MockType<Repository<any>> => ({
  find: jest.fn(),
  findOne: jest.fn(),
  save: jest.fn(),
  create: jest.fn(),
  update: jest.fn(),
  delete: jest.fn(),
  findAndCount: jest.fn(),
});

describe('ReportsService', () => {
  let service: ReportsService;
  let dailySummaryRepository: MockType<Repository<DailySummary>>;
  let incomeService: IncomeService;
  let expenseService: ExpenseService;

  const mockIncomeService = {
    summarizeIncomesForDate: jest.fn(),
  };

  const mockExpenseService = {
    summarizeExpensesForDate: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ReportsService,
        {
          provide: getRepositoryToken(DailySummary),
          useFactory: repositoryMockFactory,
        },
        {
          provide: IncomeService,
          useValue: mockIncomeService,
        },
        {
          provide: ExpenseService,
          useValue: mockExpenseService,
        },
      ],
    }).compile();

    service = module.get<ReportsService>(ReportsService);
    dailySummaryRepository = module.get(getRepositoryToken(DailySummary));
    incomeService = module.get<IncomeService>(IncomeService);
    expenseService = module.get<ExpenseService>(ExpenseService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
    expect(dailySummaryRepository).toBeDefined();
    expect(incomeService).toBeDefined();
    expect(expenseService).toBeDefined();
  });

  describe('getOrCreateDailySummary', () => {
    const validDate = '2023-10-15';
    const mockDailySummary: DailySummary = {
      id: 1,
      date: new Date('2023-10-15'),
      initialBalance: 500,
      totalCashSales: 800,
      totalCreditSales: 200,
      totalIncome: 1000,
      totalExpenses: 500,
      finalBalance: 1000,
      totalProfit: 500,
      incomes: [],
      expenses: [],
    };

    it('should return existing daily summary if found', async () => {
      dailySummaryRepository.findOne?.mockResolvedValue(mockDailySummary);

      const result = await service.getOrCreateDailySummary(validDate);

      expect(result).toBe(mockDailySummary);
      expect(dailySummaryRepository.findOne).toHaveBeenCalledWith({
        where: { date: new Date(2023, 9, 15) }, // month is 0-indexed
        relations: {
          incomes: {
            person: true,
            paymentMethod: true,
            paymentType: true,
            incomeConcept: true,
            user: true,
          },
          expenses: {
            person: true,
            paymentMethod: true,
            paymentType: true,
            expenseConcept: true,
            user: true,
          },
        },
      });
    });

    it('should create new daily summary if not found', async () => {
      const mockIncomeData = {
        totalIncome: 1000,
        transactions: [
          {
            id: 1,
            value: 800,
            paymentType: { code: 1 }, // cash sales
          },
          {
            id: 2,
            value: 200,
            paymentType: { code: 2 }, // credit sales
          },
        ] as Income[],
      };

      const mockExpenseData = {
        totalExpense: 500,
        transactions: [] as Expense[],
      };

      const mockPreviousSummary = {
        finalBalance: 300,
      } as DailySummary;

      dailySummaryRepository.findOne?.mockResolvedValueOnce(null); // No existing summary
      dailySummaryRepository.findOne?.mockResolvedValueOnce(mockPreviousSummary); // Previous day summary
      mockIncomeService.summarizeIncomesForDate.mockResolvedValue(mockIncomeData);
      mockExpenseService.summarizeExpensesForDate.mockResolvedValue(mockExpenseData);
      dailySummaryRepository.create?.mockReturnValue(mockDailySummary);
      dailySummaryRepository.save?.mockResolvedValue(mockDailySummary);

      const result = await service.getOrCreateDailySummary(validDate);

      expect(result).toBe(mockDailySummary);
      expect(mockIncomeService.summarizeIncomesForDate).toHaveBeenCalledWith(new Date(2023, 9, 15));
      expect(mockExpenseService.summarizeExpensesForDate).toHaveBeenCalledWith(
        new Date(2023, 9, 15)
      );
      expect(dailySummaryRepository.create).toHaveBeenCalledWith({
        date: new Date(2023, 9, 15),
        initialBalance: 300,
        totalCashSales: 800,
        totalCreditSales: 200,
        totalIncome: 1000,
        totalExpenses: 500,
        finalBalance: 800, // 300 + 1000 - 500
        totalProfit: 500, // 1000 - 500
        incomes: mockIncomeData.transactions,
        expenses: mockExpenseData.transactions,
      });
      expect(dailySummaryRepository.save).toHaveBeenCalledWith(mockDailySummary);
    });

    it('should handle no previous day summary (initial balance = 0)', async () => {
      const mockIncomeData = {
        totalIncome: 1000,
        transactions: [
          {
            id: 1,
            value: 1000,
            paymentType: { code: 1 },
          },
        ] as Income[],
      };

      const mockExpenseData = {
        totalExpense: 500,
        transactions: [] as Expense[],
      };

      dailySummaryRepository.findOne?.mockResolvedValueOnce(null); // No existing summary
      dailySummaryRepository.findOne?.mockRejectedValueOnce(new Error('Not found')); // No previous day
      mockIncomeService.summarizeIncomesForDate.mockResolvedValue(mockIncomeData);
      mockExpenseService.summarizeExpensesForDate.mockResolvedValue(mockExpenseData);
      dailySummaryRepository.create?.mockReturnValue(mockDailySummary);
      dailySummaryRepository.save?.mockResolvedValue(mockDailySummary);

      const result = await service.getOrCreateDailySummary(validDate);

      expect(result).toBe(mockDailySummary);
      expect(dailySummaryRepository.create).toHaveBeenCalledWith({
        date: new Date(2023, 9, 15),
        initialBalance: 0, // No previous summary
        totalCashSales: 1000,
        totalCreditSales: 0,
        totalIncome: 1000,
        totalExpenses: 500,
        finalBalance: 500, // 0 + 1000 - 500
        totalProfit: 500,
        incomes: mockIncomeData.transactions,
        expenses: mockExpenseData.transactions,
      });
    });

    it('should throw BadRequestException for invalid date format', async () => {
      const invalidDate = 'invalid-date';

      await expect(service.getOrCreateDailySummary(invalidDate)).rejects.toThrow(
        BadRequestException
      );
      await expect(service.getOrCreateDailySummary(invalidDate)).rejects.toThrow(
        'Invalid date format. Use YYYY-MM-DD.'
      );
    });

    it('should handle empty date string', async () => {
      await expect(service.getOrCreateDailySummary('')).rejects.toThrow(BadRequestException);
    });

    it('should handle malformed date string', async () => {
      await expect(service.getOrCreateDailySummary('2023-13-45')).rejects.toThrow(
        BadRequestException
      );
    });
  });

  describe('getMonthlyReport', () => {
    it('should validate year and month', async () => {
      // año inválido (0)
      await expect(service.getMonthlyReport(0, 10)).rejects.toThrow(BadRequestException);
      // mes inválido (0)
      await expect(service.getMonthlyReport(2023, 0)).rejects.toThrow(BadRequestException);
      // mes inválido (> 12)
      await expect(service.getMonthlyReport(2023, 13)).rejects.toThrow(BadRequestException);
      // año no entero
      await expect(service.getMonthlyReport(2023.5, 10)).rejects.toThrow(BadRequestException);
      // año NaN
      await expect(service.getMonthlyReport(Number.NaN, 10)).rejects.toThrow(BadRequestException);
      // mes NaN
      await expect(service.getMonthlyReport(2023, Number.NaN)).rejects.toThrow(BadRequestException);
    });

    it('should return aggregated totals, averages and best/worst day', async () => {
      // mezcla de fechas como Date, string ISO y number (timestamp) para cubrir normalización
      const raw = [
        {
          id: 1,
          date: new Date(2023, 9, 1), // 2023-10-01
          totalIncome: 1000,
          totalExpenses: 900,
          totalProfit: 100,
        },
        {
          id: 2,
          date: '2023-10-15', // string ISO
          totalIncome: 2500,
          totalExpenses: 500,
          totalProfit: 2000,
        },
        {
          id: 3,
          date: new Date(2023, 9, 20).getTime(), // number
          totalIncome: 1500,
          totalExpenses: 700,
          totalProfit: 800,
        },
      ] as unknown as DailySummary[];

      dailySummaryRepository.find?.mockResolvedValue(raw);

      const report = await service.getMonthlyReport(2023, 10);

      // totales
      expect(report.totalIncome).toBe(1000 + 2500 + 1500);
      expect(report.totalExpenses).toBe(900 + 500 + 700);
      expect(report.totalProfit).toBe(100 + 2000 + 800);

      // promedios sobre 3 días
      expect(report.averageDailyIncome).toBe(report.totalIncome / 3);
      expect(report.averageDailyExpenses).toBe(report.totalExpenses / 3);

      // mejor / peor día por profit
      expect(report.bestDay).toEqual({ date: '2023-10-15', profit: 2000 });
      expect(report.worstDay).toEqual({ date: '2023-10-01', profit: 100 });

      // debe regresar los dailyReports ordenados ASC por fecha
      expect(report.dailyReports.length).toBe(3);
      expect((report.dailyReports[0].date as unknown as Date).toISOString().slice(0, 10)).toBe(
        '2023-10-01'
      );
      expect((report.dailyReports[1].date as unknown as Date).toISOString().slice(0, 10)).toBe(
        '2023-10-15'
      );
      expect((report.dailyReports[2].date as unknown as Date).toISOString().slice(0, 10)).toBe(
        '2023-10-20'
      );

      // verifica que se use Between con el rango del mes y order ASC
      expect(dailySummaryRepository.find).toHaveBeenCalledWith(
        expect.objectContaining({
          // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
          where: expect.objectContaining({ date: expect.anything() }),
          order: { date: 'ASC' },
        })
      );
    });

    it('should handle empty month data returning zeros and empty best/worst', async () => {
      dailySummaryRepository.find?.mockResolvedValue([]);

      const report = await service.getMonthlyReport(2024, 2);

      expect(report.totalIncome).toBe(0);
      expect(report.totalExpenses).toBe(0);
      expect(report.totalProfit).toBe(0);
      expect(report.averageDailyIncome).toBe(0);
      expect(report.averageDailyExpenses).toBe(0);
      expect(report.bestDay).toEqual({ date: '', profit: 0 });
      expect(report.worstDay).toEqual({ date: '', profit: 0 });
      expect(report.dailyReports).toEqual([]);
    });
  });

  describe('recalculateDailyReport', () => {
    const validDate = '2023-10-15';
    const mockDailySummary: DailySummary = {
      id: 1,
      date: new Date('2023-10-15'),
      initialBalance: 500,
      totalCashSales: 800,
      totalCreditSales: 200,
      totalIncome: 1000,
      totalExpenses: 500,
      finalBalance: 1000,
      totalProfit: 500,
      incomes: [],
      expenses: [],
    };

    it('should delete existing summary and create new one', async () => {
      const mockIncomeData = {
        totalIncome: 1200,
        transactions: [] as Income[],
      };

      const mockExpenseData = {
        totalExpense: 600,
        transactions: [] as Expense[],
      };

      dailySummaryRepository.delete?.mockResolvedValue({ affected: 1 });
      dailySummaryRepository.findOne?.mockResolvedValue(null); // No previous summary
      mockIncomeService.summarizeIncomesForDate.mockResolvedValue(mockIncomeData);
      mockExpenseService.summarizeExpensesForDate.mockResolvedValue(mockExpenseData);
      dailySummaryRepository.create?.mockReturnValue(mockDailySummary);
      dailySummaryRepository.save?.mockResolvedValue(mockDailySummary);

      const result = await service.recalculateDailyReport(validDate);

      expect(result).toBe(mockDailySummary);
      expect(dailySummaryRepository.delete).toHaveBeenCalledWith({
        date: new Date(validDate),
      });
      expect(dailySummaryRepository.save).toHaveBeenCalledWith(mockDailySummary);
    });

    it('should throw BadRequestException for invalid date format', async () => {
      const invalidDate = 'invalid-date';

      await expect(service.recalculateDailyReport(invalidDate)).rejects.toThrow(
        BadRequestException
      );
      await expect(service.recalculateDailyReport(invalidDate)).rejects.toThrow(
        'Invalid date format. Use YYYY-MM-DD.'
      );
    });
  });

  describe('handleDailySummaryJob', () => {
    beforeEach(() => {
      // Mock console methods to avoid test output noise
      jest.spyOn(console, 'log').mockImplementation(() => {});
      jest.spyOn(console, 'error').mockImplementation(() => {});
    });

    afterEach(() => {
      // Restore console methods
      jest.restoreAllMocks();
    });

    it('should generate report for yesterday if not exists', async () => {
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);
      const yesterdayStr = yesterday.toISOString().split('T')[0];

      dailySummaryRepository.findOne?.mockResolvedValue(null); // No existing report

      // Mock the private calculateDailySummary method
      const mockSummary = { id: 1 } as DailySummary;
      jest.spyOn(service as any, 'calculateDailySummary').mockResolvedValue(mockSummary);

      await service.handleDailySummaryJob();

      expect(dailySummaryRepository.findOne).toHaveBeenCalled();
      expect(console.log).toHaveBeenCalledWith(`Generating daily summary for ${yesterdayStr}`);
      expect(console.log).toHaveBeenCalledWith(
        `Daily summary generated successfully for ${yesterdayStr}`
      );
    });

    it('should skip generation if report already exists', async () => {
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);
      const mockSummary = { id: 1 } as DailySummary;

      dailySummaryRepository.findOne?.mockResolvedValue(mockSummary); // Existing report

      await service.handleDailySummaryJob();

      expect(dailySummaryRepository.findOne).toHaveBeenCalledWith({
        where: { date: yesterday },
      });
      expect(console.log).toHaveBeenCalledWith(
        `Daily summary already exists for ${yesterday.toISOString().split('T')[0]}`
      );
    });

    it('should handle errors gracefully without crashing', async () => {
      dailySummaryRepository.findOne?.mockRejectedValue(new Error('Database error'));

      // Should not throw
      await expect(service.handleDailySummaryJob()).resolves.not.toThrow();

      expect(console.error).toHaveBeenCalledWith('Error in daily summary job:', expect.any(Error));
    });
  });
});
