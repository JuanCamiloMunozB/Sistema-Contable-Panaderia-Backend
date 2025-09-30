import { Test, TestingModule } from '@nestjs/testing';
import { Response } from 'express';
import { PrivilegesGuard } from '../core/auth/guards/privileges.guard';
import { ExcelService } from '../excel/excel.service';
import { SupabaseAuthGuard } from '../supabase/guards/supabase-auth.guard';
import { DailyExportQueryDto } from './dto/daily-export-options.dto';
import { MonthlyExportQueryDto } from './dto/monthly-export-options.dto';
import { DailySummary } from './entities/daily-summary.entity';
import { ReportsController } from './reports.controller';
import { ReportsService } from './reports.service';
import { MonthlyReport } from './types/monthly-report.type';

describe('ReportsController', () => {
  let controller: ReportsController;
  let reportsService: ReportsService;
  let excelService: ExcelService;

  const mockReportsService = {
    getOrCreateDailySummary: jest.fn(),
    getMonthlyReport: jest.fn(),
  };

  const mockExcelService = {
    exportSummaryToExcel: jest.fn(),
    exportMonthlyReportToExcel: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [ReportsController],
      providers: [
        {
          provide: ReportsService,
          useValue: mockReportsService,
        },
        {
          provide: ExcelService,
          useValue: mockExcelService,
        },
      ],
    })
      .overrideGuard(SupabaseAuthGuard)
      .useValue({ canActivate: () => true })
      .overrideGuard(PrivilegesGuard)
      .useValue({ canActivate: () => true })
      .compile();

    controller = module.get<ReportsController>(ReportsController);
    reportsService = module.get<ReportsService>(ReportsService);
    excelService = module.get<ExcelService>(ExcelService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
    expect(reportsService).toBeDefined();
    expect(excelService).toBeDefined();
  });

  describe('getDailySummary', () => {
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

    it('should return daily summary for provided date', async () => {
      const date = '2023-10-15';
      mockReportsService.getOrCreateDailySummary.mockResolvedValue(mockDailySummary);

      const result = await controller.getDailySummary(date);

      expect(result).toBe(mockDailySummary);
      expect(mockReportsService.getOrCreateDailySummary).toHaveBeenCalledWith(date);
    });

    it('should return daily summary for current date when no date provided', async () => {
      const currentDate = new Date().toISOString().slice(0, 10);
      mockReportsService.getOrCreateDailySummary.mockResolvedValue(mockDailySummary);

      const result = await controller.getDailySummary();

      expect(result).toBe(mockDailySummary);
      expect(mockReportsService.getOrCreateDailySummary).toHaveBeenCalledWith(currentDate);
    });
  });

  describe('exportDailySummary', () => {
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

    const mockBuffer = Buffer.from('excel data');
    let mockResponseSet: jest.Mock;
    let mockResponseSend: jest.Mock;
    let mockResponse: Response;

    beforeEach(() => {
      mockResponseSet = jest.fn().mockReturnThis();
      mockResponseSend = jest.fn().mockReturnThis();
      mockResponse = {
        set: mockResponseSet,
        send: mockResponseSend,
      } as unknown as Response;
    });

    it('should export daily summary with provided date and query', async () => {
      const query: DailyExportQueryDto = {
        date: '2023-10-15',
        includeDetails: true,
      };

      mockReportsService.getOrCreateDailySummary.mockResolvedValue(mockDailySummary);
      mockExcelService.exportSummaryToExcel.mockReturnValue(mockBuffer);

      await controller.exportDailySummary(mockResponse, query);

      expect(mockReportsService.getOrCreateDailySummary).toHaveBeenCalledWith('2023-10-15');
      expect(mockExcelService.exportSummaryToExcel).toHaveBeenCalledWith(mockDailySummary, query);
      expect(mockResponseSet).toHaveBeenCalledWith({
        'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        'Content-Disposition': 'attachment; filename="daily-report-2023-10-15.xlsx"',
      });
      expect(mockResponseSend).toHaveBeenCalledWith(mockBuffer);
    });

    it('should export daily summary with current date when no query provided', async () => {
      const currentDate = new Date().toISOString().slice(0, 10);
      mockReportsService.getOrCreateDailySummary.mockResolvedValue(mockDailySummary);
      mockExcelService.exportSummaryToExcel.mockReturnValue(mockBuffer);

      await controller.exportDailySummary(mockResponse);

      expect(mockReportsService.getOrCreateDailySummary).toHaveBeenCalledWith(currentDate);
      expect(mockExcelService.exportSummaryToExcel).toHaveBeenCalledWith(
        mockDailySummary,
        undefined
      );
      expect(mockResponseSet).toHaveBeenCalledWith({
        'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        'Content-Disposition': `attachment; filename="daily-report-${currentDate}.xlsx"`,
      });
      expect(mockResponseSend).toHaveBeenCalledWith(mockBuffer);
    });

    it('should handle empty query object', async () => {
      const query: DailyExportQueryDto = {};
      const currentDate = new Date().toISOString().slice(0, 10);

      mockReportsService.getOrCreateDailySummary.mockResolvedValue(mockDailySummary);
      mockExcelService.exportSummaryToExcel.mockReturnValue(mockBuffer);

      await controller.exportDailySummary(mockResponse, query);

      expect(mockReportsService.getOrCreateDailySummary).toHaveBeenCalledWith(currentDate);
      expect(mockExcelService.exportSummaryToExcel).toHaveBeenCalledWith(mockDailySummary, query);
    });
  });

  describe('getMonthlyReport', () => {
    const mockMonthlyReport: MonthlyReport = {
      year: 2023,
      month: 10,
      totalIncome: 30000,
      totalExpenses: 15000,
      totalProfit: 15000,
      dailyReports: [],
      averageDailyIncome: 1000,
      averageDailyExpenses: 500,
      bestDay: { date: '2023-10-15', profit: 2000 },
      worstDay: { date: '2023-10-01', profit: 100 },
    };

    it('should return monthly report for provided year and month', async () => {
      const year = 2023;
      const month = 10;
      mockReportsService.getMonthlyReport.mockResolvedValue(mockMonthlyReport);

      const result = await controller.getMonthlyReport(year, month);

      expect(result).toBe(mockMonthlyReport);
      expect(mockReportsService.getMonthlyReport).toHaveBeenCalledWith(year, month);
    });

    it('should return monthly report for current year and month when not provided', async () => {
      const now = new Date();
      const currentYear = now.getFullYear();
      const currentMonth = now.getMonth() + 1;

      mockReportsService.getMonthlyReport.mockResolvedValue(mockMonthlyReport);

      const result = await controller.getMonthlyReport();

      expect(result).toBe(mockMonthlyReport);
      expect(mockReportsService.getMonthlyReport).toHaveBeenCalledWith(currentYear, currentMonth);
    });

    it('should use current year when only month is provided', async () => {
      const now = new Date();
      const currentYear = now.getFullYear();
      const month = 5;

      mockReportsService.getMonthlyReport.mockResolvedValue(mockMonthlyReport);

      const result = await controller.getMonthlyReport(undefined, month);

      expect(result).toBe(mockMonthlyReport);
      expect(mockReportsService.getMonthlyReport).toHaveBeenCalledWith(currentYear, month);
    });

    it('should use current month when only year is provided', async () => {
      const now = new Date();
      const year = 2023;
      const currentMonth = now.getMonth() + 1;

      mockReportsService.getMonthlyReport.mockResolvedValue(mockMonthlyReport);

      const result = await controller.getMonthlyReport(year);

      expect(result).toBe(mockMonthlyReport);
      expect(mockReportsService.getMonthlyReport).toHaveBeenCalledWith(year, currentMonth);
    });
  });

  describe('exportMonthlyReport', () => {
    const mockMonthlyReport: MonthlyReport = {
      year: 2023,
      month: 10,
      totalIncome: 30000,
      totalExpenses: 15000,
      totalProfit: 15000,
      dailyReports: [],
      averageDailyIncome: 1000,
      averageDailyExpenses: 500,
      bestDay: { date: '2023-10-15', profit: 2000 },
      worstDay: { date: '2023-10-01', profit: 100 },
    };

    const mockBuffer = Buffer.from('excel data');
    let mockResponseSet: jest.Mock;
    let mockResponseSend: jest.Mock;
    let mockResponse: Response;

    beforeEach(() => {
      mockResponseSet = jest.fn().mockReturnThis();
      mockResponseSend = jest.fn().mockReturnThis();
      mockResponse = {
        set: mockResponseSet,
        send: mockResponseSend,
      } as unknown as Response;
    });

    it('should export monthly report with provided query', async () => {
      const query: MonthlyExportQueryDto = {
        year: 2023,
        month: 10,
        includeDetails: true,
      };

      mockReportsService.getMonthlyReport.mockResolvedValue(mockMonthlyReport);
      mockExcelService.exportMonthlyReportToExcel.mockReturnValue(mockBuffer);

      await controller.exportMonthlyReport(mockResponse, query);

      expect(mockReportsService.getMonthlyReport).toHaveBeenCalledWith(2023, 10);
      expect(mockExcelService.exportMonthlyReportToExcel).toHaveBeenCalledWith(
        mockMonthlyReport,
        expect.objectContaining({ includeDetails: true })
      );

      expect(mockResponseSet).toHaveBeenCalledWith({
        'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        'Content-Disposition': 'attachment; filename="monthly-report-2023-10.xlsx"',
      });
      expect(mockResponseSend).toHaveBeenCalledWith(mockBuffer);
    });

    it('should export monthly report with current year and month when no query provided', async () => {
      const now = new Date();
      const currentYear = now.getFullYear();
      const currentMonth = now.getMonth() + 1;

      mockReportsService.getMonthlyReport.mockResolvedValue(mockMonthlyReport);
      mockExcelService.exportMonthlyReportToExcel.mockReturnValue(mockBuffer);

      await controller.exportMonthlyReport(mockResponse, {} as unknown as MonthlyExportQueryDto);

      expect(mockReportsService.getMonthlyReport).toHaveBeenCalledWith(currentYear, currentMonth);
      expect(mockExcelService.exportMonthlyReportToExcel).toHaveBeenCalledWith(
        mockMonthlyReport,
        expect.any(Object)
      );
      expect(mockResponseSet).toHaveBeenCalledWith({
        'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        'Content-Disposition': `attachment; filename="monthly-report-${currentYear}-${currentMonth}.xlsx"`,
      });
      expect(mockResponseSend).toHaveBeenCalledWith(mockBuffer);
    });

    it('should handle empty query object', async () => {
      const query: MonthlyExportQueryDto = {};
      const now = new Date();
      const currentYear = now.getFullYear();
      const currentMonth = now.getMonth() + 1;

      mockReportsService.getMonthlyReport.mockResolvedValue(mockMonthlyReport);
      mockExcelService.exportMonthlyReportToExcel.mockReturnValue(mockBuffer);

      await controller.exportMonthlyReport(mockResponse, query);

      expect(mockReportsService.getMonthlyReport).toHaveBeenCalledWith(currentYear, currentMonth);
      expect(mockExcelService.exportMonthlyReportToExcel).toHaveBeenCalledWith(
        mockMonthlyReport,
        query
      );
    });
  });
});
