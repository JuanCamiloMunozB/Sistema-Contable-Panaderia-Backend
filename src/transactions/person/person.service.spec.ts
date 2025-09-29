/* eslint-disable @typescript-eslint/unbound-method */
import { NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreatePersonDto } from './dto/create-person.dto';
import { UpdatePersonDto } from './dto/update-person.dto';
import { Person } from './entities/person.entity';
import { PersonService } from './person.service';

describe('PersonService', () => {
  let service: PersonService;
  let repository: jest.Mocked<Repository<Person>>;

  const mockPerson: Person = {
    documentNumber: '12345678',
    documentType: 'CC',
    name: 'John Doe',
    incomes: [],
    expenses: [],
  };

  beforeEach(async () => {
    const repositoryMock = {
      findOne: jest.fn(),
      create: jest.fn(),
      save: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        PersonService,
        {
          provide: getRepositoryToken(Person),
          useValue: repositoryMock,
        },
      ],
    }).compile();

    service = module.get<PersonService>(PersonService);
    repository = module.get(getRepositoryToken(Person));
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('findByDocument', () => {
    it('should return a person when found', async () => {
      repository.findOne.mockResolvedValue(mockPerson);

      const result = await service.findByDocument('12345678');

      expect(repository.findOne).toHaveBeenCalledWith({
        where: { documentNumber: '12345678' },
      });
      expect(result).toBe(mockPerson);
    });

    it('should throw NotFoundException when person not found', async () => {
      repository.findOne.mockResolvedValue(null);

      await expect(service.findByDocument('99999999')).rejects.toThrow(NotFoundException);
      await expect(service.findByDocument('99999999')).rejects.toThrow('Person not found');
    });
  });

  describe('findOrCreate', () => {
    const createDto: CreatePersonDto = {
      documentNumber: '12345678',
      documentType: 'CC',
      name: 'John Doe',
    };

    it('should return existing person if found', async () => {
      repository.findOne.mockResolvedValue(mockPerson);

      const result = await service.findOrCreate(createDto);

      expect(repository.findOne).toHaveBeenCalledWith({
        where: { documentNumber: createDto.documentNumber },
      });
      expect(result).toBe(mockPerson);
      expect(repository.create).not.toHaveBeenCalled();
      expect(repository.save).not.toHaveBeenCalled();
    });

    it('should create new person if not found', async () => {
      repository.findOne.mockResolvedValue(null);
      repository.create.mockReturnValue(mockPerson);
      repository.save.mockResolvedValue(mockPerson);

      const result = await service.findOrCreate(createDto);

      expect(repository.findOne).toHaveBeenCalledWith({
        where: { documentNumber: createDto.documentNumber },
      });
      expect(repository.create).toHaveBeenCalledWith(createDto);
      expect(repository.save).toHaveBeenCalledWith(mockPerson);
      expect(result).toBe(mockPerson);
    });
  });

  describe('updatePersonIfNeeded', () => {
    const updateDto: UpdatePersonDto = {
      documentType: 'TI',
      name: 'Jane Doe',
    };

    it('should update person successfully', async () => {
      const updatedPerson = { ...mockPerson, ...updateDto };
      repository.findOne.mockResolvedValue(mockPerson);
      repository.save.mockResolvedValue(updatedPerson);

      const result = await service.updatePersonIfNeeded('12345678', updateDto);

      expect(repository.findOne).toHaveBeenCalledWith({
        where: { documentNumber: '12345678' },
      });
      expect(repository.save).toHaveBeenCalledWith(updatedPerson);
      expect(result).toBe(updatedPerson);
    });

    it('should throw NotFoundException when person not found', async () => {
      repository.findOne.mockResolvedValue(null);

      await expect(service.updatePersonIfNeeded('99999999', updateDto)).rejects.toThrow(
        NotFoundException
      );
      await expect(service.updatePersonIfNeeded('99999999', updateDto)).rejects.toThrow(
        'Person not found'
      );
    });

    it('should handle partial updates', async () => {
      const partialUpdateDto: UpdatePersonDto = {
        name: 'Updated Name',
      };
      const updatedPerson = { ...mockPerson, name: 'Updated Name' };
      repository.findOne.mockResolvedValue(mockPerson);
      repository.save.mockResolvedValue(updatedPerson);

      const result = await service.updatePersonIfNeeded('12345678', partialUpdateDto);

      expect(repository.save).toHaveBeenCalledWith(updatedPerson);
      expect(result.name).toBe('Updated Name');
      expect(result.documentType).toBe(mockPerson.documentType);
    });

    it('should handle empty update', async () => {
      const emptyUpdateDto: UpdatePersonDto = {};
      repository.findOne.mockResolvedValue(mockPerson);
      repository.save.mockResolvedValue(mockPerson);

      const result = await service.updatePersonIfNeeded('12345678', emptyUpdateDto);

      expect(repository.save).toHaveBeenCalledWith(mockPerson);
      expect(result).toBe(mockPerson);
    });
  });
});
