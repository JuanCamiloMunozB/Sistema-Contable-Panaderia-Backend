import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { SUPABASE_CLIENT } from '../../supabase/supabase.client';
import { Role } from '../auth/entities/role.entity';
import { User } from './entities/user.entity';
import { UserService } from './user.service';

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

describe('UserService', () => {
  let service: UserService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UserService,
        { provide: getRepositoryToken(User), useFactory: repositoryMockFactory },
        { provide: getRepositoryToken(Role), useFactory: repositoryMockFactory },
        {
          provide: SUPABASE_CLIENT,
          useValue: {
            auth: {
              admin: {
                createUser: jest.fn(),
                updateUserById: jest.fn(),
                deleteUser: jest.fn(),
              },
            },
          },
        },
      ],
    }).compile();

    service = module.get<UserService>(UserService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  // Non-fragile smoke tests for public API
  it('should expose public API methods', () => {
    expect(typeof service.create).toBe('function');
    expect(typeof service.listUsers).toBe('function');
    expect(typeof service.getUserById).toBe('function');
    expect(typeof service.update).toBe('function');
    expect(typeof service.remove).toBe('function');
    expect(typeof service.importUsersFromExcel).toBe('function');
    expect(typeof service.changePassword).toBe('function');
    expect(typeof service.resetPassword).toBe('function');
  });
});
