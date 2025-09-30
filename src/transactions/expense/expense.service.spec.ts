/* eslint-disable @typescript-eslint/unbound-method */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-unsafe-argument */
import { BadRequestException, NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as XLSX from 'xlsx';
import { ConceptsService } from '../../catalogs/concepts/concepts.service';
import { PaymentsService } from '../../catalogs/payments/payments.service';
import { UserService } from '../../core/user/user.service';
import { PersonService } from '../person/person.service';
import { CreateExpenseDto } from './dto/create-expense.dto';
import { ExpenseFilterDto } from './dto/expense-filter.dto';
import { UpdateExpenseDto } from './dto/update-expense.dto';
import { Expense } from './entities/expense.entity';
import { ExpenseService } from './expense.service';

// Mock XLSX module
jest.mock('xlsx', () => ({
  read: jest.fn(),
  utils: {
    sheet_to_json: jest.fn(),
    decode_range: jest.fn(),
  },
}));

describe('ExpenseService', () => {
  let service: ExpenseService;
  let repository: jest.Mocked<Repository<Expense>>;
  let personService: jest.Mocked<PersonService>;
  let conceptsService: jest.Mocked<ConceptsService>;
  let paymentsService: jest.Mocked<PaymentsService>;
  let userService: jest.Mocked<UserService>;

  const mockUser = {
    id: 1,
    name: 'John',
    lastName: 'Doe',
    email: 'john@example.com',
  };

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
    const repositoryMock = {
      create: jest.fn(),
      save: jest.fn(),
      find: jest.fn(),
      findOne: jest.fn(),
      findAndCount: jest.fn(),
      delete: jest.fn(),
    };

    const personServiceMock = {
      findOrCreate: jest.fn(),
      updatePersonIfNeeded: jest.fn(),
    };

    const conceptsServiceMock = {
      findExpenseConceptByCode: jest.fn(),
    };

    const paymentsServiceMock = {
      findMethodByCode: jest.fn(),
      findTypeByCode: jest.fn(),
    };

    const userServiceMock = {
      getUserById: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ExpenseService,
        { provide: getRepositoryToken(Expense), useValue: repositoryMock },
        { provide: PersonService, useValue: personServiceMock },
        { provide: ConceptsService, useValue: conceptsServiceMock },
        { provide: PaymentsService, useValue: paymentsServiceMock },
        { provide: UserService, useValue: userServiceMock },
      ],
    }).compile();

    service = module.get<ExpenseService>(ExpenseService);
    repository = module.get(getRepositoryToken(Expense));
    personService = module.get<PersonService>(PersonService) as jest.Mocked<PersonService>;
    conceptsService = module.get<ConceptsService>(ConceptsService) as jest.Mocked<ConceptsService>;
    paymentsService = module.get<PaymentsService>(PaymentsService) as jest.Mocked<PaymentsService>;
    userService = module.get<UserService>(UserService) as jest.Mocked<UserService>;
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('create', () => {
    const createDto: CreateExpenseDto = {
      value: 1000,
      additionalDetail: 'Test expense',
      date: new Date('2024-01-01'),
      expenseConceptCode: 1,
      paymentMethodCode: 1,
      paymentTypeCode: 1,
      person: {
        documentNumber: '12345',
        documentType: 'CC',
        name: 'John Doe',
      },
    };

    beforeEach(() => {
      repository.findOne.mockResolvedValue(null);
      personService.findOrCreate.mockResolvedValue(mockExpense.person as any);
      conceptsService.findExpenseConceptByCode.mockResolvedValue(mockExpense.expenseConcept as any);
      paymentsService.findMethodByCode.mockResolvedValue(mockExpense.paymentMethod as any);
      paymentsService.findTypeByCode.mockResolvedValue(mockExpense.paymentType as any);
      userService.getUserById.mockResolvedValue(mockUser as any);
      repository.create.mockReturnValue(mockExpense);
      repository.save.mockResolvedValue(mockExpense);
      // Mock the service's own findOne method for the final return
      jest.spyOn(service, 'findOne').mockResolvedValue(mockExpense);
    });

    it('should create an expense successfully', async () => {
      const result = await service.create(createDto, 1);

      expect(repository.findOne).toHaveBeenCalledWith({
        where: expect.objectContaining({
          value: createDto.value,
          user: { id: 1 },
          expenseConcept: { code: createDto.expenseConceptCode },
        }),
      });
      expect(personService.findOrCreate).toHaveBeenCalledWith(createDto.person);
      expect(conceptsService.findExpenseConceptByCode).toHaveBeenCalledWith(
        createDto.expenseConceptCode
      );
      expect(paymentsService.findMethodByCode).toHaveBeenCalledWith(createDto.paymentMethodCode);
      expect(paymentsService.findTypeByCode).toHaveBeenCalledWith(createDto.paymentTypeCode);
      expect(userService.getUserById).toHaveBeenCalledWith(1);
      expect(repository.create).toHaveBeenCalled();
      expect(repository.save).toHaveBeenCalled();
      expect(result).toBeDefined();
    });

    it('should throw BadRequestException when duplicate expense exists', async () => {
      repository.findOne.mockResolvedValue(mockExpense);

      await expect(service.create(createDto, 1)).rejects.toThrow(BadRequestException);
      await expect(service.create(createDto, 1)).rejects.toThrow(
        'A similar expense with the same amount, date (day), user, and concept already exists'
      );
    });

    it('should create expense without person', async () => {
      const createDtoWithoutPerson = { ...createDto, person: undefined };

      const result = await service.create(createDtoWithoutPerson, 1);

      expect(personService.findOrCreate).not.toHaveBeenCalled();
      expect(result).toBeDefined();
    });
  });

  describe('findAll', () => {
    it('should return paginated expenses', async () => {
      const filter: ExpenseFilterDto = { page: 1, size: 10 };
      const expenses = [mockExpense];
      const total = 1;

      repository.findAndCount.mockResolvedValue([expenses, total]);

      const result = await service.findAll(filter);

      expect(repository.findAndCount).toHaveBeenCalledWith({
        where: expect.any(Array),
        relations: expect.objectContaining({
          person: true,
          expenseConcept: true,
          paymentMethod: true,
          paymentType: true,
          user: true,
        }),
        select: expect.any(Object),
        order: { date: 'DESC', id: 'DESC' },
        skip: 0,
        take: 10,
      });

      expect(result).toEqual({
        data: expenses,
        total,
        page: 1,
        size: 10,
      });
    });

    it('should handle filters correctly', async () => {
      const filter: ExpenseFilterDto = {
        page: 1,
        size: 5,
        search: 'test',
        dateFrom: new Date('2024-01-01'),
        dateTo: new Date('2024-01-31'),
        userId: 1,
        expenseConceptCode: 1,
      };

      repository.findAndCount.mockResolvedValue([[], 0]);

      await service.findAll(filter);

      expect(repository.findAndCount).toHaveBeenCalledWith({
        where: expect.any(Array),
        relations: expect.any(Object),
        select: expect.any(Object),
        order: { date: 'DESC', id: 'DESC' },
        skip: 0,
        take: 5,
      });
    });

    it('should handle pagination correctly', async () => {
      const filter: ExpenseFilterDto = { page: 3, size: 15 };

      repository.findAndCount.mockResolvedValue([[], 0]);

      await service.findAll(filter);

      expect(repository.findAndCount).toHaveBeenCalledWith({
        where: expect.any(Array),
        relations: expect.any(Object),
        select: expect.any(Object),
        order: { date: 'DESC', id: 'DESC' },
        skip: 30, // (3-1) * 15
        take: 15,
      });
    });
  });

  describe('findOne', () => {
    it('should return an expense by id', async () => {
      repository.findOne.mockResolvedValue(mockExpense);

      const result = await service.findOne(1);

      expect(repository.findOne).toHaveBeenCalledWith({
        where: { id: 1 },
        relations: expect.objectContaining({
          person: true,
          expenseConcept: true,
          paymentMethod: true,
          paymentType: true,
          user: true,
        }),
        select: expect.any(Object),
      });
      expect(result).toBe(mockExpense);
    });

    it('should throw NotFoundException when expense not found', async () => {
      repository.findOne.mockResolvedValue(null);

      await expect(service.findOne(999)).rejects.toThrow(NotFoundException);
      await expect(service.findOne(999)).rejects.toThrow('Expense not found');
    });
  });

  describe('update', () => {
    const updateDto: UpdateExpenseDto = {
      value: 1500,
      additionalDetail: 'Updated expense',
      person: {
        documentNumber: '12345',
        documentType: 'CC',
        name: 'John Doe Updated',
      },
    };

    beforeEach(() => {
      // Mock findOne to return existing expense
      jest.spyOn(service, 'findOne').mockResolvedValue(mockExpense);
      personService.updatePersonIfNeeded.mockResolvedValue(mockExpense.person as any);
      repository.save.mockResolvedValue({ ...mockExpense, ...updateDto } as any);
    });

    it('should update an expense successfully', async () => {
      const result = await service.update(1, updateDto);

      expect(service.findOne).toHaveBeenCalledWith(1);
      expect(personService.updatePersonIfNeeded).toHaveBeenCalledWith('12345', updateDto.person);
      expect(repository.save).toHaveBeenCalled();
      expect(result).toBeDefined();
    });

    it('should throw BadRequestException when person documentNumber is missing', async () => {
      const updateDtoWithoutDocNumber = {
        ...updateDto,
        person: { documentType: 'CC', name: 'John' },
      };

      await expect(service.update(1, updateDtoWithoutDocNumber as any)).rejects.toThrow(
        BadRequestException
      );
      await expect(service.update(1, updateDtoWithoutDocNumber as any)).rejects.toThrow(
        'Person documentNumber is required'
      );
    });

    it('should handle creating new person when document number changes', async () => {
      const updateDtoWithNewPerson = {
        ...updateDto,
        person: {
          documentNumber: '67890',
          documentType: 'CC',
          name: 'Jane Doe',
        },
      };

      personService.findOrCreate.mockResolvedValue({
        documentNumber: '67890',
        documentType: 'CC',
        name: 'Jane Doe',
      } as any);

      await service.update(1, updateDtoWithNewPerson);

      expect(personService.findOrCreate).toHaveBeenCalledWith(updateDtoWithNewPerson.person);
    });
  });

  describe('remove', () => {
    it('should remove an expense successfully', async () => {
      repository.delete.mockResolvedValue({ affected: 1, raw: {} });

      await service.remove(1);

      expect(repository.delete).toHaveBeenCalledWith(1);
    });

    it('should throw NotFoundException when expense not found', async () => {
      repository.delete.mockResolvedValue({ affected: 0, raw: {} });

      await expect(service.remove(999)).rejects.toThrow(NotFoundException);
      await expect(service.remove(999)).rejects.toThrow('Expense not found');
    });
  });

  describe('importFromExcel', () => {
    const mockBuffer = Buffer.from('mock excel data');
    const mockWorksheet = {};
    const mockWorkbook = {
      SheetNames: ['Sheet1'],
      Sheets: { Sheet1: mockWorksheet },
    };

    beforeEach(() => {
      (XLSX.read as jest.Mock).mockReturnValue(mockWorkbook);
      (XLSX.utils.decode_range as jest.Mock).mockReturnValue({ e: { r: 10 } });
      (XLSX.utils.sheet_to_json as jest.Mock).mockReturnValue([
        {
          date: '2024-01-01',
          value: '1000',
          expenseConceptCode: '1',
          paymentMethodCode: '1',
          paymentTypeCode: '1',
          additionalDetail: 'Test expense',
          personDocumentNumber: '12345',
          personDocumentType: 'CC',
          personName: 'John Doe',
        },
      ]);

      // Mock the create method
      jest.spyOn(service, 'create').mockResolvedValue(mockExpense);
    });

    it('should import expenses from Excel successfully', async () => {
      const result = await service.importFromExcel(mockBuffer, 1);

      expect(XLSX.read).toHaveBeenCalledWith(mockBuffer, { type: 'buffer' });
      expect(service.create).toHaveBeenCalled();
      expect(result.created).toBe(1);
      expect(result.skipped).toBe(0);
      expect(result.errors).toHaveLength(0);
    });

    it('should throw BadRequestException when file buffer is missing', async () => {
      await expect(service.importFromExcel(null as any, 1)).rejects.toThrow(BadRequestException);
      await expect(service.importFromExcel(null as any, 1)).rejects.toThrow(
        'File buffer is required'
      );
    });

    it('should throw BadRequestException when worksheet is empty', async () => {
      (XLSX.utils.decode_range as jest.Mock).mockReturnValue({ e: { r: 0 } });

      await expect(service.importFromExcel(mockBuffer, 1)).rejects.toThrow(BadRequestException);
      await expect(service.importFromExcel(mockBuffer, 1)).rejects.toThrow(
        'Excel file must contain at least one data row'
      );
    });

    it('should handle validation errors in Excel rows', async () => {
      (XLSX.utils.sheet_to_json as jest.Mock).mockReturnValue([
        {
          date: 'invalid-date',
          value: '1000',
          expenseConceptCode: '1',
          paymentMethodCode: '1',
          paymentTypeCode: '1',
        },
      ]);

      const result = await service.importFromExcel(mockBuffer, 1);

      expect(result.created).toBe(0);
      expect(result.skipped).toBe(1);
      expect(result.errors).toHaveLength(1);
      expect(result.errors[0].reason).toContain('Invalid date format');
    });

    it('should skip rows with missing required fields', async () => {
      // Create a row that has all columns but some values are missing
      (XLSX.utils.sheet_to_json as jest.Mock).mockReturnValue([
        {
          date: '2024-01-01',
          value: '', // empty value
          expenseConceptCode: '1',
          paymentMethodCode: '1',
          paymentTypeCode: '1',
          additionalDetail: 'Test expense',
        },
      ]);

      const result = await service.importFromExcel(mockBuffer, 1);

      expect(result.created).toBe(0);
      expect(result.skipped).toBe(1);
      expect(result.errors).toHaveLength(1);
      expect(result.errors[0].reason).toContain('Missing required fields');
    });
  });

  describe('summarizeExpensesForDate', () => {
    it('should return expense summary for a specific date', async () => {
      const testDate = new Date('2024-01-01');
      const expenses = [
        { ...mockExpense, value: 1000, expenseConcept: { code: 1 } },
        { ...mockExpense, value: 500, expenseConcept: { code: 2 } },
        { ...mockExpense, value: 300, expenseConcept: { code: 1 } },
      ];

      repository.find.mockResolvedValue(expenses as any);

      const result = await service.summarizeExpensesForDate(testDate);

      // Check that repository.find was called with the correct structure
      expect(repository.find).toHaveBeenCalledWith({
        where: {
          date: expect.objectContaining({
            _type: 'between',
            _value: expect.any(Array),
          }),
        },
        relations: {
          person: true,
          expenseConcept: true,
          paymentMethod: true,
          paymentType: true,
          user: true,
        },
        select: {
          id: true,
          value: true,
          additionalDetail: true,
          date: true,
          person: {
            documentNumber: true,
            documentType: true,
            name: true,
          },
          expenseConcept: {
            code: true,
            description: true,
          },
          paymentMethod: {
            code: true,
            description: true,
          },
          paymentType: {
            code: true,
            description: true,
          },
          user: {
            id: true,
            name: true,
            lastName: true,
          },
        },
        order: { date: 'DESC', id: 'DESC' },
      });

      expect(result.totalExpense).toBe(1800);
      expect(result.breakdownByConcept).toEqual({
        1: 1300,
        2: 500,
      });
      expect(result.transactions).toEqual(expenses);
    });

    it('should return zero totals when no expenses found', async () => {
      repository.find.mockResolvedValue([]);

      const result = await service.summarizeExpensesForDate(new Date('2024-01-01'));

      expect(result.totalExpense).toBe(0);
      expect(result.breakdownByConcept).toEqual({});
    });
  });

  describe('listByUser', () => {
    it('should return expenses for a specific user within date range', async () => {
      const userId = 1;
      const dateRange = {
        from: new Date('2024-01-01'),
        to: new Date('2024-01-31'),
      };

      repository.find.mockResolvedValue([mockExpense]);

      const result = await service.listByUser(userId, dateRange);

      expect(repository.find).toHaveBeenCalledWith({
        where: expect.objectContaining({
          user: { id: userId },
        }),
        relations: expect.any(Object),
        select: expect.any(Object),
        order: { date: 'DESC', id: 'DESC' },
      });
      expect(result).toEqual([mockExpense]);
    });
  });
});
