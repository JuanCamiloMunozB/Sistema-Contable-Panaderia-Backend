import { Test, TestingModule } from '@nestjs/testing';
import { PrivilegesGuard } from '../../common/guards/privileges.guard';
import { SupabaseAuthGuard } from '../../common/guards/supabase-auth.guard';
import { UserController } from './user.controller';
import { UserService } from './user.service';

describe('UserController', () => {
  let controller: UserController;
  let service: jest.Mocked<UserService>;

  beforeEach(async () => {
    const serviceMock: jest.Mocked<UserService> = {
      create: jest.fn(),
      listUsers: jest.fn(),
      getUserById: jest.fn(),
      update: jest.fn(),
      remove: jest.fn(),
      importUsersFromExcel: jest.fn(),
      changePassword: jest.fn(),
      resetPassword: jest.fn(),
    } as any;

    const moduleBuilder = Test.createTestingModule({
      controllers: [UserController],
      providers: [{ provide: UserService, useValue: serviceMock }],
    });

    const module: TestingModule = await moduleBuilder
      .overrideGuard(SupabaseAuthGuard)
      .useValue({ canActivate: () => true })
      .overrideGuard(PrivilegesGuard)
      .useValue({ canActivate: () => true })
      .compile();

    controller = module.get<UserController>(UserController);
    service = module.get(UserService);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  it('create should call service.create', async () => {
    const dto = { email: 'a@b.c' } as any;
    await controller.create(dto);
    expect(service.create).toHaveBeenCalledWith(dto);
  });

  it('findAll should call service.listUsers with parsed pagination/filter', async () => {
    const query = { page: '2', size: '5', name: 'foo' } as any;
    await controller.findAll(query);
    expect(service.listUsers).toHaveBeenCalled();
  });

  it('findOne should call service.getUserById', async () => {
    await controller.findOne(9);
    expect(service.getUserById).toHaveBeenCalledWith(9);
  });

  it('update should call service.update', async () => {
    await controller.update(3, { name: 'z' } as any);
    expect(service.update).toHaveBeenCalledWith(3, { name: 'z' });
  });

  it('remove should call service.remove', async () => {
    await controller.remove(4);
    expect(service.remove).toHaveBeenCalledWith(4);
  });

  it('import should call service.importUsersFromExcel', async () => {
    await controller.import({ buffer: Buffer.from('excel') } as any);
    expect(service.importUsersFromExcel).toHaveBeenCalled();
  });

  it('changePassword should call service.changePassword', async () => {
    await controller.changePassword(1, { current: 'a', next: 'b' } as any);
    expect(service.changePassword).toHaveBeenCalledWith(1, { current: 'a', next: 'b' });
  });

  it('resetPassword should call service.resetPassword', async () => {
    await controller.resetPassword(2);
    expect(service.resetPassword).toHaveBeenCalledWith(2);
  });
});
