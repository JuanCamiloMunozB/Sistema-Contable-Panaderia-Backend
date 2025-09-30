import { INestApplication } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import request from 'supertest';
import { PaymentsController } from '../../src/catalogs/payments/payments.controller';
import { PaymentsService } from '../../src/catalogs/payments/payments.service';
import { PrivilegesGuard } from '../../src/core/auth/guards/privileges.guard';
import { SupabaseAuthGuard } from '../../src/supabase/guards/supabase-auth.guard';
import { httpServer } from './utils/http-server';

import { PaymentMethod } from '../../src/catalogs/payments/entities/payment-method.entity';
import { PaymentType } from '../../src/catalogs/payments/entities/payment-type.entity';

describe('[E2E] Payments', () => {
  let app: INestApplication;

  const serviceMock: Partial<PaymentsService> = {
    // (): Promise<PaymentMethod[]>
    findAllMethods: jest
      .fn<Promise<PaymentMethod[]>, []>()
      .mockResolvedValue([{ code: 1, description: 'Credit Card' } as PaymentMethod]),

    // (code: number): Promise<PaymentMethod>
    findMethodByCode: jest
      .fn<Promise<PaymentMethod>, [number]>()
      .mockImplementation((c: number) =>
        Promise.resolve({ code: c, description: 'M' } as PaymentMethod)
      ),

    // (): Promise<PaymentType[]>
    findAllTypes: jest
      .fn<Promise<PaymentType[]>, []>()
      .mockResolvedValue([{ code: 1, description: 'Electronic' } as PaymentType]),

    // (code: number): Promise<PaymentType>
    findTypeByCode: jest
      .fn<Promise<PaymentType>, [number]>()
      .mockImplementation((c: number) =>
        Promise.resolve({ code: c, description: 'T' } as PaymentType)
      ),
  };

  beforeAll(async () => {
    const mod: TestingModule = await Test.createTestingModule({
      controllers: [PaymentsController],
      providers: [{ provide: PaymentsService, useValue: serviceMock }],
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

  it('GET /payments/methods', async () => {
    await request(httpServer(app))
      .get('/payments/methods')
      .expect(200)
      .expect([{ code: 1, description: 'Credit Card' }]);
  });

  it('GET /payments/methods/:code', async () => {
    await request(httpServer(app))
      .get('/payments/methods/5')
      .expect(200)
      .expect({ code: 5, description: 'M' });
  });

  it('GET /payments/types', async () => {
    await request(httpServer(app))
      .get('/payments/types')
      .expect(200)
      .expect([{ code: 1, description: 'Electronic' }]);
  });

  it('GET /payments/types/:code', async () => {
    await request(httpServer(app))
      .get('/payments/types/3')
      .expect(200)
      .expect({ code: 3, description: 'T' });
  });
});
