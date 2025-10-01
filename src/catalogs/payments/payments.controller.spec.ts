/* eslint-disable @typescript-eslint/unbound-method */
import { Test, TestingModule } from '@nestjs/testing';
import { PrivilegesGuard } from '../../core/auth/guards/privileges.guard';
import { SupabaseAuthGuard } from '../../supabase/guards/supabase-auth.guard';
import { PaymentMethod } from './entities/payment-method.entity';
import { PaymentType } from './entities/payment-type.entity';
import { PaymentsController } from './payments.controller';
import { PaymentsService } from './payments.service';

describe('PaymentsController', () => {
  let controller: PaymentsController;
  let service: jest.Mocked<PaymentsService>;

  const mockPaymentMethod: PaymentMethod = {
    code: 1,
    description: 'Credit Card',
    incomes: [],
    expenses: [],
  };

  const mockPaymentType: PaymentType = {
    code: 1,
    description: 'Electronic',
    incomes: [],
    expenses: [],
  };

  beforeEach(async () => {
    const serviceMock: Partial<jest.Mocked<PaymentsService>> = {
      findAllMethods: jest.fn(),
      findMethodByCode: jest.fn(),
      findAllTypes: jest.fn(),
      findTypeByCode: jest.fn(),
    };

    const moduleBuilder = Test.createTestingModule({
      controllers: [PaymentsController],
      providers: [{ provide: PaymentsService, useValue: serviceMock }],
    });

    const module: TestingModule = await moduleBuilder
      .overrideGuard(SupabaseAuthGuard)
      .useValue({ canActivate: () => true as const })
      .overrideGuard(PrivilegesGuard)
      .useValue({ canActivate: () => true as const })
      .compile();

    controller = module.get<PaymentsController>(PaymentsController);
    service = module.get<PaymentsService>(PaymentsService) as jest.Mocked<PaymentsService>;
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('findAllMethods', () => {
    it('should call service.findAllMethods', async () => {
      service.findAllMethods.mockResolvedValue([mockPaymentMethod]);

      const result = await controller.findAllMethods();

      expect(service.findAllMethods).toHaveBeenCalled();
      expect(result).toEqual([mockPaymentMethod]);
    });
  });

  describe('findMethodByCode', () => {
    it('should call service.findMethodByCode with correct code', async () => {
      const code = 1;
      service.findMethodByCode.mockResolvedValue(mockPaymentMethod);

      const result = await controller.findMethodByCode(code);

      expect(service.findMethodByCode).toHaveBeenCalledWith(code);
      expect(result).toEqual(mockPaymentMethod);
    });
  });

  describe('findAllTypes', () => {
    it('should call service.findAllTypes', async () => {
      service.findAllTypes.mockResolvedValue([mockPaymentType]);

      const result = await controller.findAllTypes();

      expect(service.findAllTypes).toHaveBeenCalled();
      expect(result).toEqual([mockPaymentType]);
    });
  });

  describe('findTypeByCode', () => {
    it('should call service.findTypeByCode with correct code', async () => {
      const code = 1;
      service.findTypeByCode.mockResolvedValue(mockPaymentType);

      const result = await controller.findTypeByCode(code);

      expect(service.findTypeByCode).toHaveBeenCalledWith(code);
      expect(result).toEqual(mockPaymentType);
    });
  });
});
