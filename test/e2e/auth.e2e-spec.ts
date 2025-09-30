import { INestApplication } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import request from 'supertest';
import { AuthController } from '../../src/core/auth/auth.controller';
import { AuthService } from '../../src/core/auth/auth.service';
import { PrivilegesGuard } from '../../src/core/auth/guards/privileges.guard';
import { SupabaseAuthGuard } from '../../src/supabase/guards/supabase-auth.guard';
import { httpServer } from './utils/http-server';

interface LoginDto {
  username: string;
  password: string;
}
interface Tokens {
  accessToken: string;
  refreshToken?: string;
}

describe('[E2E] Auth', () => {
  let app: INestApplication;

  const serviceMock: Partial<AuthService> = {
    // login(dto: LoginDto): Promise<Tokens>
    login: jest
      .fn<Promise<Tokens>, [LoginDto]>()
      .mockResolvedValue({ accessToken: 'a', refreshToken: 'r' }),

    // refreshToken(token: string): Promise<{ accessToken: string }>
    refreshToken: jest
      .fn<Promise<{ accessToken: string }>, [string]>()
      .mockResolvedValue({ accessToken: 'new-a' }),

    // logout(userId: number): Promise<void>
    logout: jest.fn<Promise<void>, [number]>().mockResolvedValue(undefined),

    // El resto pueden quedar placeholders si no los usa la ruta
    listRoles: jest.fn(),
    getRole: jest.fn(),
    listPrivileges: jest.fn(),
    getPrivilege: jest.fn(),
    assignRoleToUser: jest.fn(),
    removeRoleFromUser: jest.fn(),
    assignPrivilegeToRole: jest.fn(),
    removePrivilegeFromRole: jest.fn(),
    hasPrivilege: jest.fn(),
  };

  beforeAll(async () => {
    const moduleRef: TestingModule = await Test.createTestingModule({
      controllers: [AuthController],
      providers: [{ provide: AuthService, useValue: serviceMock }],
    })
      .overrideGuard(SupabaseAuthGuard)
      .useValue({ canActivate: () => true })
      .overrideGuard(PrivilegesGuard)
      .useValue({ canActivate: () => true })
      .compile();

    app = moduleRef.createNestApplication();
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('POST /auth/login', async () => {
    const dto: LoginDto = { username: 'a@b.c', password: 'secret' };
    await request(httpServer(app))
      .post('/auth/login')
      .send(dto)
      .expect(201)
      .expect({ accessToken: 'a', refreshToken: 'r' });
  });

  it('POST /auth/refresh', async () => {
    await request(httpServer(app))
      .post('/auth/refresh')
      .send({ token: 'r' })
      .expect(201)
      .expect({ accessToken: 'new-a' });
  });

  it('POST /auth/logout/:userId', async () => {
    await request(httpServer(app))
      .post('/auth/logout/1') // 1 -> number en la ruta
      .expect(201);
  });
});
