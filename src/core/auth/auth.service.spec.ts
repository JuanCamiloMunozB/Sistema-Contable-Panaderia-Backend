import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { SUPABASE_CLIENT } from '../../supabase/supabase.client';
import { User } from '../user/entities/user.entity';
import { AuthService } from './auth.service';
import { Privilege } from './entities/privilege.entity';
import { Role } from './entities/role.entity';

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

describe('AuthService', () => {
  let service: AuthService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        { provide: getRepositoryToken(User), useFactory: repositoryMockFactory },
        { provide: getRepositoryToken(Role), useFactory: repositoryMockFactory },
        { provide: getRepositoryToken(Privilege), useFactory: repositoryMockFactory },
        {
          provide: SUPABASE_CLIENT,
          useValue: {
            auth: {
              getUser: jest.fn().mockResolvedValue({ data: { user: { id: 'u1' } }, error: null }),
              signInWithPassword: jest.fn(),
              refreshSession: jest.fn(),
              signOut: jest.fn(),
            },
          },
        },
      ],
    }).compile();

    service = module.get<AuthService>(AuthService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  // smoke tests for public methods
  it('should expose public API methods', () => {
    expect(typeof service.login).toBe('function');
    expect(typeof service.refreshToken).toBe('function');
    expect(typeof service.logout).toBe('function');
    expect(typeof service.listRoles).toBe('function');
    expect(typeof service.getRole).toBe('function');
    expect(typeof service.listPrivileges).toBe('function');
    expect(typeof service.getPrivilege).toBe('function');
    expect(typeof service.assignRoleToUser).toBe('function');
    expect(typeof service.removeRoleFromUser).toBe('function');
    expect(typeof service.assignPrivilegeToRole).toBe('function');
    expect(typeof service.removePrivilegeFromRole).toBe('function');
    expect(typeof service.hasPrivilege).toBe('function');
  });
});
