import { INestApplication } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import request from 'supertest';
import { ConceptsController } from '../../src/catalogs/concepts/concepts.controller';
import { ConceptsService } from '../../src/catalogs/concepts/concepts.service';
import { PrivilegesGuard } from '../../src/core/auth/guards/privileges.guard';
import { SupabaseAuthGuard } from '../../src/supabase/guards/supabase-auth.guard';
import { httpServer } from './utils/http-server';

// Importa las entidades que usa el servicio
import { ExpenseConcept } from '../../src/catalogs/concepts/entities/expense-concept.entity';
import { IncomeConcept } from '../../src/catalogs/concepts/entities/income-concept.entity';

describe('[E2E] Concepts', () => {
  let app: INestApplication;

  const serviceMock: Partial<ConceptsService> = {
    // (): Promise<ExpenseConcept[]>
    findAllExpenseConcepts: jest
      .fn<Promise<ExpenseConcept[]>, []>()
      .mockResolvedValue([{ code: 1, description: 'Rent' } as ExpenseConcept]),

    // (code: number): Promise<ExpenseConcept>
    findExpenseConceptByCode: jest
      .fn<Promise<ExpenseConcept>, [number]>()
      .mockImplementation((c: number) =>
        Promise.resolve({ code: c, description: 'X' } as ExpenseConcept)
      ),

    // (): Promise<IncomeConcept[]>
    findAllIncomeConcepts: jest
      .fn<Promise<IncomeConcept[]>, []>()
      .mockResolvedValue([{ code: 9, description: 'Salary' } as IncomeConcept]),

    // (code: number): Promise<IncomeConcept>
    findIncomeConceptByCode: jest
      .fn<Promise<IncomeConcept>, [number]>()
      .mockImplementation((c: number) =>
        Promise.resolve({ code: c, description: 'Y' } as IncomeConcept)
      ),
  };

  beforeAll(async () => {
    const mod: TestingModule = await Test.createTestingModule({
      controllers: [ConceptsController],
      providers: [{ provide: ConceptsService, useValue: serviceMock }],
    })
      .overrideGuard(SupabaseAuthGuard)
      .useValue({ canActivate: () => true })
      .overrideGuard(PrivilegesGuard)
      .useValue({ canActivate: () => true })
      .compile();

    app = mod.createNestApplication();
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('GET /concepts/expenses', async () => {
    await request(httpServer(app))
      .get('/concepts/expenses')
      .expect(200)
      .expect([{ code: 1, description: 'Rent' }]);
  });

  it('GET /concepts/expenses/:code', async () => {
    await request(httpServer(app))
      .get('/concepts/expenses/7')
      .expect(200)
      .expect({ code: 7, description: 'X' });
  });

  it('GET /concepts/incomes', async () => {
    await request(httpServer(app))
      .get('/concepts/incomes')
      .expect(200)
      .expect([{ code: 9, description: 'Salary' }]);
  });

  it('GET /concepts/incomes/:code', async () => {
    await request(httpServer(app))
      .get('/concepts/incomes/11')
      .expect(200)
      .expect({ code: 11, description: 'Y' });
  });
});
