/* eslint-disable @typescript-eslint/unbound-method */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
import { BadRequestException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { ImportResultDto } from '../../common/dto/import-result.dto';
import { PagedResultDto } from '../../common/dto/paged-result.dto';
import { PrivilegesGuard } from '../../core/auth/guards/privileges.guard';
import { SupabaseAuthGuard } from '../../supabase/guards/supabase-auth.guard';
import { CreateExpenseDto } from './dto/create-expense.dto';
import { ExpenseFilterDto } from './dto/expense-filter.dto';
import { UpdateExpenseDto } from './dto/update-expense.dto';
import { Expense } from './entities/expense.entity';
import { ExpenseController } from './expense.controller';
import { ExpenseService } from './expense.service';

describe('ExpenseController', () => {
  let controller: ExpenseController;
  let service: jest.Mocked<ExpenseService>;

  const mockUser = { id: 1, privileges: ['VIEW_ALL_TRANSACTIONS'] };
  const mockExpense: Expense = {
    id: 1,
    value: 1000,
    additionalDetail: 'Test expense',
    date: new Date('2024-01-01'),
    user: mockUser as any,
    expenseConcept: { code: 1, description: 'Food' } as any,
    paymentMethod: { code: 1, description: 'Cash' } as any,
    paymentType: { code: 1, description: 'Immediate' } as any,
    person: { documentNumber: '12345', documentType: 'CC', name: 'John Doe' } as any,
  };

  beforeEach(async () => {
    const serviceMock: Partial<jest.Mocked<ExpenseService>> = {
      create: jest.fn(),
      findAll: jest.fn(),
      findOne: jest.fn(),
      update: jest.fn(),
      remove: jest.fn(),
      importFromExcel: jest.fn(),
      summarizeExpensesForDate: jest.fn(),
    };

    const moduleBuilder = Test.createTestingModule({
      controllers: [ExpenseController],
      providers: [{ provide: ExpenseService, useValue: serviceMock }],
    });

    const module: TestingModule = await moduleBuilder
      .overrideGuard(SupabaseAuthGuard)
      .useValue({ canActivate: () => true as const })
      .overrideGuard(PrivilegesGuard)
      .useValue({ canActivate: () => true as const })
      .compile();

    controller = module.get<ExpenseController>(ExpenseController);
    service = module.get<ExpenseService>(ExpenseService) as jest.Mocked<ExpenseService>;
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('create', () => {
    it('should create an expense', async () => {
      const createDto: CreateExpenseDto = {
        value: 1000,
        additionalDetail: 'Test expense',
        date: new Date('2024-01-01'),
        expenseConceptCode: 1,
        paymentMethodCode: 1,
        paymentTypeCode: 1,
      };

      service.create.mockResolvedValue(mockExpense);

      const result = await controller.create(createDto, mockUser);

      expect(service.create).toHaveBeenCalledWith(createDto, mockUser.id);
      expect(result).toBe(mockExpense);
    });
  });

  describe('findAll', () => {
    it('should return paginated expenses', async () => {
      const filter: ExpenseFilterDto = { page: 1, size: 10 };
      const expectedResult: PagedResultDto<Expense> = {
        data: [mockExpense],
        total: 1,
        page: 1,
        size: 10,
      };

      service.findAll.mockResolvedValue(expectedResult);

      const result = await controller.findAll(filter);

      expect(service.findAll).toHaveBeenCalledWith(filter);
      expect(result).toBe(expectedResult);
    });

    it('should handle empty filter', async () => {
      const filter: ExpenseFilterDto = {};
      const expectedResult: PagedResultDto<Expense> = {
        data: [],
        total: 0,
        page: 1,
        size: 10,
      };

      service.findAll.mockResolvedValue(expectedResult);

      const result = await controller.findAll(filter);

      expect(service.findAll).toHaveBeenCalledWith(filter);
      expect(result).toBe(expectedResult);
    });
  });

  describe('getTotals', () => {
    it('should return expense totals for a valid date', async () => {
      const dateString = '2024-01-01';
      const expectedResult = {
        totalExpense: 5000,
        breakdownByConcept: { 1: 3000, 2: 2000 },
        transactions: [mockExpense],
      };

      service.summarizeExpensesForDate.mockResolvedValue(expectedResult);

      const result = await controller.getTotals(dateString);

      expect(service.summarizeExpensesForDate).toHaveBeenCalledWith(new Date(dateString));
      expect(result).toBe(expectedResult);
    });

    it('should throw BadRequestException for invalid date format', () => {
      const invalidDateString = 'invalid-date';

      expect(() => controller.getTotals(invalidDateString)).toThrow(BadRequestException);
      expect(() => controller.getTotals(invalidDateString)).toThrow(
        'Invalid date format. Use YYYY-MM-DD format.'
      );
    });
  });

  describe('findOne', () => {
    it('should return a single expense', async () => {
      const id = 1;
      service.findOne.mockResolvedValue(mockExpense);

      const result = await controller.findOne(id, mockUser);

      expect(service.findOne).toHaveBeenCalledWith(id);
      expect(result).toBe(mockExpense);
    });
  });

  describe('update', () => {
    it('should update an expense', async () => {
      const id = 1;
      const updateDto: UpdateExpenseDto = {
        value: 1500,
        additionalDetail: 'Updated expense',
        person: {
          documentNumber: '12345',
          documentType: 'CC',
          name: 'John Doe',
        },
      };
      const updatedExpense: Expense = {
        ...mockExpense,
        value: updateDto.value!,
        additionalDetail: updateDto.additionalDetail,
      };

      service.update.mockResolvedValue(updatedExpense);

      const result = await controller.update(id, updateDto);

      expect(service.update).toHaveBeenCalledWith(id, updateDto);
      expect(result).toBe(updatedExpense);
    });
  });

  describe('remove', () => {
    it('should remove an expense', async () => {
      const id = 1;
      service.remove.mockResolvedValue(undefined);

      const result = await controller.remove(id);

      expect(service.remove).toHaveBeenCalledWith(id);
      expect(result).toBeUndefined();
    });
  });

  describe('import', () => {
    it('should import expenses from Excel file', async () => {
      const mockFile = {
        buffer: Buffer.from('test'),
      } as Express.Multer.File;

      const expectedResult: ImportResultDto<Expense> = {
        created: 2,
        skipped: 1,
        errors: [],
        entities: [mockExpense],
      };

      service.importFromExcel.mockResolvedValue(expectedResult);

      const result = await controller.import(mockFile, mockUser);

      expect(service.importFromExcel).toHaveBeenCalledWith(mockFile.buffer, mockUser.id);
      expect(result).toBe(expectedResult);
    });

    it('should handle import with no file', async () => {
      const expectedResult: ImportResultDto<Expense> = {
        created: 0,
        skipped: 0,
        errors: [],
        entities: [],
      };

      service.importFromExcel.mockResolvedValue(expectedResult);

      // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
      const result = await controller.import(undefined as any, mockUser);

      expect(service.importFromExcel).toHaveBeenCalledWith(undefined, mockUser.id);
      expect(result).toBe(expectedResult);
    });
  });
});
