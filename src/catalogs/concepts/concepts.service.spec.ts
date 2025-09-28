import { NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ConceptsService } from './concepts.service';
import { ExpenseConcept } from './entities/expense-concept.entity';
import { IncomeConcept } from './entities/income-concept.entity';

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

describe('ConceptsService', () => {
  let service: ConceptsService;
  let expenseConceptRepository: MockType<Repository<ExpenseConcept>>;
  let incomeConceptRepository: MockType<Repository<IncomeConcept>>;

  const mockExpenseConcept: ExpenseConcept = {
    code: 1,
    description: 'Office Supplies',
    expenses: [],
  };

  const mockIncomeConcept: IncomeConcept = {
    code: 1,
    description: 'Sales Revenue',
    incomes: [],
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ConceptsService,
        {
          provide: getRepositoryToken(ExpenseConcept),
          useFactory: repositoryMockFactory,
        },
        {
          provide: getRepositoryToken(IncomeConcept),
          useFactory: repositoryMockFactory,
        },
      ],
    }).compile();

    service = module.get<ConceptsService>(ConceptsService);
    expenseConceptRepository = module.get(getRepositoryToken(ExpenseConcept));
    incomeConceptRepository = module.get(getRepositoryToken(IncomeConcept));
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('findAllExpenseConcepts', () => {
    it('should return an array of expense concepts', async () => {
      const mockExpenseConcepts = [mockExpenseConcept];
      expenseConceptRepository.find!.mockReturnValue(mockExpenseConcepts);

      const result = await service.findAllExpenseConcepts();

      expect(expenseConceptRepository.find).toHaveBeenCalled();
      expect(result).toEqual(mockExpenseConcepts);
    });
  });

  describe('findExpenseConceptByCode', () => {
    it('should return an expense concept when found', async () => {
      const code = 1;
      expenseConceptRepository.findOne!.mockReturnValue(mockExpenseConcept);

      const result = await service.findExpenseConceptByCode(code);

      expect(expenseConceptRepository.findOne).toHaveBeenCalledWith({ where: { code } });
      expect(result).toEqual(mockExpenseConcept);
    });

    it('should throw NotFoundException when expense concept not found', async () => {
      const code = 999;
      expenseConceptRepository.findOne!.mockReturnValue(null);

      await expect(service.findExpenseConceptByCode(code)).rejects.toThrow(
        new NotFoundException('Expense concept not found')
      );

      expect(expenseConceptRepository.findOne).toHaveBeenCalledWith({ where: { code } });
    });
  });

  describe('findAllIncomeConcepts', () => {
    it('should return an array of income concepts', async () => {
      const mockIncomeConcepts = [mockIncomeConcept];
      incomeConceptRepository.find!.mockReturnValue(mockIncomeConcepts);

      const result = await service.findAllIncomeConcepts();

      expect(incomeConceptRepository.find).toHaveBeenCalled();
      expect(result).toEqual(mockIncomeConcepts);
    });
  });

  describe('findIncomeConceptByCode', () => {
    it('should return an income concept when found', async () => {
      const code = 1;
      incomeConceptRepository.findOne!.mockReturnValue(mockIncomeConcept);

      const result = await service.findIncomeConceptByCode(code);

      expect(incomeConceptRepository.findOne).toHaveBeenCalledWith({ where: { code } });
      expect(result).toEqual(mockIncomeConcept);
    });

    it('should throw NotFoundException when income concept not found', async () => {
      const code = 999;
      incomeConceptRepository.findOne!.mockReturnValue(null);

      await expect(service.findIncomeConceptByCode(code)).rejects.toThrow(
        new NotFoundException('Income concept not found')
      );

      expect(incomeConceptRepository.findOne).toHaveBeenCalledWith({ where: { code } });
    });
  });

  // smoke tests for public methods
  it('should expose public API methods', () => {
    expect(typeof service.findAllExpenseConcepts).toBe('function');
    expect(typeof service.findExpenseConceptByCode).toBe('function');
    expect(typeof service.findAllIncomeConcepts).toBe('function');
    expect(typeof service.findIncomeConceptByCode).toBe('function');
  });
});
