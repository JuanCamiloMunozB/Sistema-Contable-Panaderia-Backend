/* eslint-disable @typescript-eslint/unbound-method */
import { Test, TestingModule } from '@nestjs/testing';
import { PrivilegesGuard } from '../../common/guards/privileges.guard';
import { SupabaseAuthGuard } from '../../common/guards/supabase-auth.guard';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { LoginDto } from './dto/login.dto';

describe('AuthController', () => {
  let controller: AuthController;
  let service: jest.Mocked<AuthService>;

  beforeEach(async () => {
    const serviceMock: Partial<jest.Mocked<AuthService>> = {
      login: jest.fn(),
      refreshToken: jest.fn(),
      logout: jest.fn(),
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

    const moduleBuilder = Test.createTestingModule({
      controllers: [AuthController],
      providers: [{ provide: AuthService, useValue: serviceMock }],
    });

    const module: TestingModule = await moduleBuilder
      .overrideGuard(SupabaseAuthGuard)
      .useValue({ canActivate: () => true as const })
      .overrideGuard(PrivilegesGuard)
      .useValue({ canActivate: () => true as const })
      .compile();

    controller = module.get<AuthController>(AuthController);
    service = module.get<AuthService>(AuthService) as jest.Mocked<AuthService>;
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  it('login should call service.login', async () => {
    const dto: LoginDto = { username: 'a@b.c', password: 'secret' };
    await controller.login(dto);
    expect(service.login).toHaveBeenCalledWith(dto);
  });

  it('refresh should call service.refreshToken', async () => {
    await controller.refreshToken('tok');
    expect(service.refreshToken).toHaveBeenCalledWith('tok');
  });

  it('logout should call service.logout', async () => {
    await controller.logout(7);
    expect(service.logout).toHaveBeenCalledWith(7);
  });

  it('list roles should call service.listRoles', async () => {
    await controller.listRoles();
    expect(service.listRoles).toHaveBeenCalled();
  });

  it('get role should call service.getRole', async () => {
    await controller.getRole(3);
    expect(service.getRole).toHaveBeenCalledWith(3);
  });

  it('list privileges should call service.listPrivileges', async () => {
    await controller.listPrivileges();
    expect(service.listPrivileges).toHaveBeenCalled();
  });

  it('get privilege should call service.getPrivilege', async () => {
    await controller.getPrivilege(5);
    expect(service.getPrivilege).toHaveBeenCalledWith(5);
  });

  it('assignRoleToUser should call service.assignRoleToUser', async () => {
    await controller.assignRoleToUser(1, 2);
    expect(service.assignRoleToUser).toHaveBeenCalledWith(1, 2);
  });

  it('removeRoleFromUser should call service.removeRoleFromUser', async () => {
    await controller.removeRoleFromUser(1, 2);
    expect(service.removeRoleFromUser).toHaveBeenCalledWith(1, 2);
  });

  it('assignPrivilegeToRole should call service.assignPrivilegeToRole', async () => {
    await controller.assignPrivilegeToRole(2, 9);
    expect(service.assignPrivilegeToRole).toHaveBeenCalledWith(2, 9);
  });

  it('removePrivilegeFromRole should call service.removePrivilegeFromRole', async () => {
    await controller.removePrivilegeFromRole(2, 9);
    expect(service.removePrivilegeFromRole).toHaveBeenCalledWith(2, 9);
  });

  it('hasPrivilege should call service.hasPrivilege', async () => {
    await controller.hasPrivilege(10, 'MANAGE_USERS');
    expect(service.hasPrivilege).toHaveBeenCalledWith(10, 'MANAGE_USERS');
  });
});
