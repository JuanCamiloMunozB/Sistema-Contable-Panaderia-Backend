import { NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { PaymentMethod } from './entities/payment-method.entity';
import { PaymentType } from './entities/payment-type.entity';
import { PaymentsService } from './payments.service';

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

describe('PaymentsService', () => {
  let service: PaymentsService;
  let paymentMethodRepository: MockType<Repository<PaymentMethod>>;
  let paymentTypeRepository: MockType<Repository<PaymentType>>;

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
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        PaymentsService,
        {
          provide: getRepositoryToken(PaymentMethod),
          useFactory: repositoryMockFactory,
        },
        {
          provide: getRepositoryToken(PaymentType),
          useFactory: repositoryMockFactory,
        },
      ],
    }).compile();

    service = module.get<PaymentsService>(PaymentsService);
    paymentMethodRepository = module.get(getRepositoryToken(PaymentMethod));
    paymentTypeRepository = module.get(getRepositoryToken(PaymentType));
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('findAllMethods', () => {
    it('should return an array of payment methods', async () => {
      const mockPaymentMethods = [mockPaymentMethod];
      paymentMethodRepository.find!.mockReturnValue(mockPaymentMethods);

      const result = await service.findAllMethods();

      expect(paymentMethodRepository.find).toHaveBeenCalled();
      expect(result).toEqual(mockPaymentMethods);
    });
  });

  describe('findMethodByCode', () => {
    it('should return a payment method when found', async () => {
      const code = 1;
      paymentMethodRepository.findOne!.mockReturnValue(mockPaymentMethod);

      const result = await service.findMethodByCode(code);

      expect(paymentMethodRepository.findOne).toHaveBeenCalledWith({ where: { code } });
      expect(result).toEqual(mockPaymentMethod);
    });

    it('should throw NotFoundException when payment method not found', async () => {
      const code = 999;
      paymentMethodRepository.findOne!.mockReturnValue(null);

      await expect(service.findMethodByCode(code)).rejects.toThrow(
        new NotFoundException('Payment method not found')
      );

      expect(paymentMethodRepository.findOne).toHaveBeenCalledWith({ where: { code } });
    });
  });

  describe('findAllTypes', () => {
    it('should return an array of payment types', async () => {
      const mockPaymentTypes = [mockPaymentType];
      paymentTypeRepository.find!.mockReturnValue(mockPaymentTypes);

      const result = await service.findAllTypes();

      expect(paymentTypeRepository.find).toHaveBeenCalled();
      expect(result).toEqual(mockPaymentTypes);
    });
  });

  describe('findTypeByCode', () => {
    it('should return a payment type when found', async () => {
      const code = 1;
      paymentTypeRepository.findOne!.mockReturnValue(mockPaymentType);

      const result = await service.findTypeByCode(code);

      expect(paymentTypeRepository.findOne).toHaveBeenCalledWith({ where: { code } });
      expect(result).toEqual(mockPaymentType);
    });

    it('should throw NotFoundException when payment type not found', async () => {
      const code = 999;
      paymentTypeRepository.findOne!.mockReturnValue(null);

      await expect(service.findTypeByCode(code)).rejects.toThrow(
        new NotFoundException('Payment type not found')
      );

      expect(paymentTypeRepository.findOne).toHaveBeenCalledWith({ where: { code } });
    });
  });

  // smoke tests for public methods
  it('should expose public API methods', () => {
    expect(typeof service.findAllMethods).toBe('function');
    expect(typeof service.findMethodByCode).toBe('function');
    expect(typeof service.findAllTypes).toBe('function');
    expect(typeof service.findTypeByCode).toBe('function');
  });
});
