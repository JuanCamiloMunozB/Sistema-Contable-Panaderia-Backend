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
import { CreateIncomeDto } from './dto/create-income.dto';
import { IncomeFilterDto } from './dto/income-filter.dto';
import { UpdateIncomeDto } from './dto/update-income.dto';
import { Income } from './entities/income.entity';
import { IncomeService } from './income.service';

// Mock XLSX module
jest.mock('xlsx', () => ({
  read: jest.fn(),
  utils: {
    sheet_to_json: jest.fn(),
    decode_range: jest.fn(),
  },
}));

describe('IncomeService', () => {
  let service: IncomeService;
  let repository: jest.Mocked<Repository<Income>>;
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

  const mockIncome: Income = {
    id: 1,
    value: 1000,
    additionalDetail: 'Test income',
    date: new Date('2024-01-01'),
    user: mockUser as any,
    incomeConcept: { code: 1, description: 'Salary' } as any,
    paymentMethod: { code: 1, description: 'Bank Transfer' } as any,
    paymentType: { code: 1, description: 'Monthly' } as any,
    person: { documentNumber: '12345', documentType: 'CC', name: 'John Doe' } as any,
  };

  beforeEach(async () => {
    const repositoryMock = {
      create: jest.fn(),
      save: jest.fn(),
      find: jest.fn(),
      findOne: jest.fn(),
      findAndCount: jest.fn(),
      delete: jest.fn().mockResolvedValue({ affected: 1 }),
      createQueryBuilder: jest.fn(() => ({
        where: jest.fn().mockReturnThis(),
        andWhere: jest.fn().mockReturnThis(),
        select: jest.fn().mockReturnThis(),
        getRawOne: jest.fn(),
      })),
    };

    const personServiceMock = {
      findOrCreate: jest.fn(),
      updatePersonIfNeeded: jest.fn(),
    };

    const conceptsServiceMock = {
      findIncomeConceptByCode: jest.fn(),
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
        IncomeService,
        { provide: getRepositoryToken(Income), useValue: repositoryMock },
        { provide: PersonService, useValue: personServiceMock },
        { provide: ConceptsService, useValue: conceptsServiceMock },
        { provide: PaymentsService, useValue: paymentsServiceMock },
        { provide: UserService, useValue: userServiceMock },
      ],
    }).compile();

    service = module.get<IncomeService>(IncomeService);
    repository = module.get(getRepositoryToken(Income));
    personService = module.get<PersonService>(PersonService) as jest.Mocked<PersonService>;
    conceptsService = module.get<ConceptsService>(ConceptsService) as jest.Mocked<ConceptsService>;
    paymentsService = module.get<PaymentsService>(PaymentsService) as jest.Mocked<PaymentsService>;
    userService = module.get<UserService>(UserService) as jest.Mocked<UserService>;
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('create', () => {
    const createIncomeDto: CreateIncomeDto = {
      date: new Date('2024-01-01'),
      value: 1000,
      incomeConceptCode: 1,
      paymentMethodCode: 1,
      paymentTypeCode: 1,
      additionalDetail: 'Test income',
      person: {
        name: 'Test Person',
        documentNumber: '123456789',
        documentType: 'CC',
      },
    };

    it('should create an income successfully', async () => {
      const mockConcept = { code: 1, description: 'Salary' };
      const mockMethod = { code: 1, description: 'Bank Transfer' };
      const mockType = { code: 1, description: 'Monthly' };
      const mockPerson = { id: 1, name: 'Test Person' };

      // Mock duplicate check to return null (no duplicate found)
      repository.findOne.mockResolvedValueOnce(null);
      // Mock findOne call at the end of create method
      repository.findOne.mockResolvedValueOnce(mockIncome);

      conceptsService.findIncomeConceptByCode.mockResolvedValue(mockConcept as any);
      paymentsService.findMethodByCode.mockResolvedValue(mockMethod as any);
      paymentsService.findTypeByCode.mockResolvedValue(mockType as any);
      personService.findOrCreate.mockResolvedValue(mockPerson as any);
      userService.getUserById.mockResolvedValue(mockUser as any);
      repository.create.mockReturnValue(mockIncome);
      repository.save.mockResolvedValue(mockIncome);

      const result = await service.create(createIncomeDto, 1);

      expect(conceptsService.findIncomeConceptByCode).toHaveBeenCalledWith(1);
      expect(paymentsService.findMethodByCode).toHaveBeenCalledWith(1);
      expect(paymentsService.findTypeByCode).toHaveBeenCalledWith(1);
      expect(personService.findOrCreate).toHaveBeenCalledWith(createIncomeDto.person);
      expect(repository.create).toHaveBeenCalled();
      expect(repository.save).toHaveBeenCalled();
      expect(result).toEqual(mockIncome);
    });

    it('should create income without person data', async () => {
      const dtoWithoutPerson = { ...createIncomeDto };
      delete dtoWithoutPerson.person;

      const mockConcept = { code: 1, description: 'Salary' };
      const mockMethod = { code: 1, description: 'Bank Transfer' };
      const mockType = { code: 1, description: 'Monthly' };

      // Mock duplicate check to return null (no duplicate found)
      repository.findOne.mockResolvedValueOnce(null);
      // Mock findOne call at the end of create method
      repository.findOne.mockResolvedValueOnce(mockIncome);

      conceptsService.findIncomeConceptByCode.mockResolvedValue(mockConcept as any);
      paymentsService.findMethodByCode.mockResolvedValue(mockMethod as any);
      paymentsService.findTypeByCode.mockResolvedValue(mockType as any);
      userService.getUserById.mockResolvedValue(mockUser as any);
      repository.create.mockReturnValue(mockIncome);
      repository.save.mockResolvedValue(mockIncome);

      const result = await service.create(dtoWithoutPerson, 1);

      expect(personService.findOrCreate).not.toHaveBeenCalled();
      expect(result).toEqual(mockIncome);
    });
  });

  describe('findAll', () => {
    it('should return all incomes without filters', async () => {
      repository.findAndCount.mockResolvedValue([[mockIncome], 1]);

      const result = await service.findAll({});

      expect(repository.findAndCount).toHaveBeenCalledWith(
        expect.objectContaining({
          relations: expect.any(Object),
          select: expect.any(Object),
          order: { date: 'DESC', id: 'DESC' },
        })
      );
      expect(result.data).toEqual([mockIncome]);
      expect(result.total).toBe(1);
    });

    it('should apply date filters', async () => {
      const filters: IncomeFilterDto = {
        dateFrom: new Date('2024-01-01'),
        dateTo: new Date('2024-01-31'),
      };

      repository.findAndCount.mockResolvedValue([[mockIncome], 1]);

      const result = await service.findAll(filters);

      expect(repository.findAndCount).toHaveBeenCalled();
      expect(result.data).toEqual([mockIncome]);
    });

    it('should apply filters', async () => {
      const filters: IncomeFilterDto = {
        incomeConceptCode: 1,
      };

      repository.findAndCount.mockResolvedValue([[mockIncome], 1]);

      const result = await service.findAll(filters);

      expect(repository.findAndCount).toHaveBeenCalled();
      expect(result.data).toEqual([mockIncome]);
      expect(result.total).toBe(1);
    });
  });

  describe('findOne', () => {
    it('should return an income by id', async () => {
      repository.findOne.mockResolvedValue(mockIncome);

      const result = await service.findOne(1);

      expect(repository.findOne).toHaveBeenCalledWith({
        where: { id: 1 },
        relations: expect.any(Object),
        select: expect.any(Object),
      });
      expect(result).toEqual(mockIncome);
    });

    it('should throw NotFoundException when income not found', async () => {
      repository.findOne.mockResolvedValue(null);

      await expect(service.findOne(1)).rejects.toThrow(NotFoundException);
    });
  });

  describe('update', () => {
    const updateIncomeDto: UpdateIncomeDto = {
      value: 1500,
      additionalDetail: 'Updated income',
    };

    it('should update an income successfully', async () => {
      const updatedIncome = { ...mockIncome, value: 1500, additionalDetail: 'Updated income' };

      repository.findOne.mockResolvedValue(mockIncome);
      repository.save.mockResolvedValue(updatedIncome);

      const result = await service.update(1, updateIncomeDto);

      expect(repository.findOne).toHaveBeenCalledWith({
        where: { id: 1 },
        relations: expect.any(Object),
        select: expect.any(Object),
      });
      expect(repository.save).toHaveBeenCalled();
      expect(result).toEqual(updatedIncome);
    });

    it('should throw NotFoundException when income not found', async () => {
      repository.findOne.mockResolvedValue(null);

      await expect(service.update(1, updateIncomeDto)).rejects.toThrow(NotFoundException);
    });
  });

  describe('remove', () => {
    it('should remove an income successfully', async () => {
      repository.delete.mockResolvedValue({ affected: 1 } as any);

      await service.remove(1);

      expect(repository.delete).toHaveBeenCalledWith(1);
    });

    it('should throw NotFoundException when income not found', async () => {
      repository.delete.mockResolvedValue({ affected: 0 } as any);

      await expect(service.remove(1)).rejects.toThrow(NotFoundException);
    });
  });

  describe('importFromExcel', () => {
    const mockBuffer = Buffer.from('mock excel data');

    beforeEach(() => {
      (XLSX.read as jest.Mock).mockReturnValue({
        SheetNames: ['Sheet1'],
        Sheets: { Sheet1: {} },
      });
      (XLSX.utils.decode_range as jest.Mock).mockReturnValue({ e: { r: 1 } });
      (XLSX.utils.sheet_to_json as jest.Mock).mockReturnValue([
        {
          date: '2024-01-01',
          value: '1000',
          incomeConceptCode: '1',
          paymentMethodCode: '1',
          paymentTypeCode: '1',
          additionalDetail: 'Test income',
          personName: 'Test Person',
          personDocumentNumber: '123456789',
          personDocumentType: 'CC',
        },
      ]);

      const mockConcept = { code: 1, description: 'Salary' };
      const mockMethod = { code: 1, description: 'Bank Transfer' };
      const mockType = { code: 1, description: 'Monthly' };
      const mockPerson = { id: 1, name: 'Test Person' };

      conceptsService.findIncomeConceptByCode.mockResolvedValue(mockConcept as any);
      paymentsService.findMethodByCode.mockResolvedValue(mockMethod as any);
      paymentsService.findTypeByCode.mockResolvedValue(mockType as any);
      personService.findOrCreate.mockResolvedValue(mockPerson as any);
      userService.getUserById.mockResolvedValue(mockUser as any);
      repository.create.mockReturnValue(mockIncome);
      repository.save.mockResolvedValue(mockIncome);
    });

    it('should import incomes from Excel successfully', async () => {
      // Reset mocks to ensure clean state
      jest.clearAllMocks();

      // Re-setup mocks for this specific test
      (XLSX.read as jest.Mock).mockReturnValue({
        SheetNames: ['Sheet1'],
        Sheets: { Sheet1: {} },
      });
      (XLSX.utils.decode_range as jest.Mock).mockReturnValue({ e: { r: 1 } });
      (XLSX.utils.sheet_to_json as jest.Mock).mockReturnValue([
        {
          date: '2024-01-01',
          value: '1000',
          incomeConceptCode: '1',
          paymentMethodCode: '1',
          paymentTypeCode: '1',
          additionalDetail: 'Test income',
          personName: 'Test Person',
          personDocumentNumber: '123456789',
          personDocumentType: 'CC',
        },
      ]);

      // Mock duplicate check calls (both in Excel import and create method)
      repository.findOne
        .mockResolvedValueOnce(null) // First call in Excel import
        .mockResolvedValueOnce(null) // Second call in create method
        .mockResolvedValueOnce(mockIncome); // Third call at end of create method

      const mockConcept = { code: 1, description: 'Salary' };
      const mockMethod = { code: 1, description: 'Bank Transfer' };
      const mockType = { code: 1, description: 'Monthly' };
      const mockPerson = { id: 1, name: 'Test Person' };

      conceptsService.findIncomeConceptByCode.mockResolvedValue(mockConcept as any);
      paymentsService.findMethodByCode.mockResolvedValue(mockMethod as any);
      paymentsService.findTypeByCode.mockResolvedValue(mockType as any);
      personService.findOrCreate.mockResolvedValue(mockPerson as any);
      userService.getUserById.mockResolvedValue(mockUser as any);
      repository.create.mockReturnValue(mockIncome);
      repository.save.mockResolvedValue(mockIncome);

      const result = await service.importFromExcel(mockBuffer, 1);

      expect(result.created).toBe(1);
      expect(result.skipped).toBe(0);
      expect(result.errors).toHaveLength(0);
    });

    it('should handle duplicate incomes', async () => {
      // Reset mocks to ensure clean state
      jest.clearAllMocks();

      // Re-setup mocks for this specific test
      (XLSX.read as jest.Mock).mockReturnValue({
        SheetNames: ['Sheet1'],
        Sheets: { Sheet1: {} },
      });
      (XLSX.utils.decode_range as jest.Mock).mockReturnValue({ e: { r: 1 } });
      (XLSX.utils.sheet_to_json as jest.Mock).mockReturnValue([
        {
          date: '2024-01-01',
          value: '1000',
          incomeConceptCode: '1',
          paymentMethodCode: '1',
          paymentTypeCode: '1',
          additionalDetail: 'Test income',
          personName: 'Test Person',
          personDocumentNumber: '123456789',
          personDocumentType: 'CC',
        },
      ]);

      // Mock existing income (duplicate found) - this will cause checkDuplicateIncome to throw
      repository.findOne.mockResolvedValue(mockIncome);

      const result = await service.importFromExcel(mockBuffer, 1);

      expect(result.created).toBe(0);
      expect(result.skipped).toBe(1);
      expect(result.errors).toHaveLength(1);
      expect(result.errors[0].reason).toContain('already exists');
    });

    it('should throw BadRequestException when file buffer is null', async () => {
      await expect(service.importFromExcel(null as any, 1)).rejects.toThrow(
        'File buffer is required'
      );
    });

    it('should throw BadRequestException when worksheet is empty', async () => {
      (XLSX.utils.decode_range as jest.Mock).mockReturnValue({ e: { r: 0 } });

      await expect(service.importFromExcel(mockBuffer, 1)).rejects.toThrow(BadRequestException);
    });
  });
});
