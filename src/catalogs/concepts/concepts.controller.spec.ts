/* eslint-disable @typescript-eslint/unbound-method */
import { Test, TestingModule } from '@nestjs/testing';
import { PrivilegesGuard } from '../../core/auth/guards/privileges.guard';
import { SupabaseAuthGuard } from '../../supabase/guards/supabase-auth.guard';
import { ConceptsController } from './concepts.controller';
import { ConceptsService } from './concepts.service';
import { ExpenseConcept } from './entities/expense-concept.entity';
import { IncomeConcept } from './entities/income-concept.entity';

describe('ConceptsController', () => {
  let controller: ConceptsController;
  let service: jest.Mocked<ConceptsService>;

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
    const serviceMock: Partial<jest.Mocked<ConceptsService>> = {
      findAllExpenseConcepts: jest.fn(),
      findExpenseConceptByCode: jest.fn(),
      findAllIncomeConcepts: jest.fn(),
      findIncomeConceptByCode: jest.fn(),
    };

    const moduleBuilder = Test.createTestingModule({
      controllers: [ConceptsController],
      providers: [{ provide: ConceptsService, useValue: serviceMock }],
    });

    const module: TestingModule = await moduleBuilder
      .overrideGuard(SupabaseAuthGuard)
      .useValue({ canActivate: () => true as const })
      .overrideGuard(PrivilegesGuard)
      .useValue({ canActivate: () => true as const })
      .compile();

    controller = module.get<ConceptsController>(ConceptsController);
    service = module.get<ConceptsService>(ConceptsService) as jest.Mocked<ConceptsService>;
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('findAllExpenseConcepts', () => {
    it('should call service.findAllExpenseConcepts', async () => {
      service.findAllExpenseConcepts.mockResolvedValue([mockExpenseConcept]);

      const result = await controller.findAllExpenseConcepts();

      expect(service.findAllExpenseConcepts).toHaveBeenCalled();
      expect(result).toEqual([mockExpenseConcept]);
    });
  });

  describe('findExpenseConceptByCode', () => {
    it('should call service.findExpenseConceptByCode with correct code', async () => {
      const code = 1;
      service.findExpenseConceptByCode.mockResolvedValue(mockExpenseConcept);

      const result = await controller.findExpenseConceptByCode(code);

      expect(service.findExpenseConceptByCode).toHaveBeenCalledWith(code);
      expect(result).toEqual(mockExpenseConcept);
    });
  });

  describe('findAllIncomeConcepts', () => {
    it('should call service.findAllIncomeConcepts', async () => {
      service.findAllIncomeConcepts.mockResolvedValue([mockIncomeConcept]);

      const result = await controller.findAllIncomeConcepts();

      expect(service.findAllIncomeConcepts).toHaveBeenCalled();
      expect(result).toEqual([mockIncomeConcept]);
    });
  });

  describe('findIncomeConceptByCode', () => {
    it('should call service.findIncomeConceptByCode with correct code', async () => {
      const code = 1;
      service.findIncomeConceptByCode.mockResolvedValue(mockIncomeConcept);

      const result = await controller.findIncomeConceptByCode(code);

      expect(service.findIncomeConceptByCode).toHaveBeenCalledWith(code);
      expect(result).toEqual(mockIncomeConcept);
    });
  });
});
