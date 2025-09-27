/* eslint-disable @typescript-eslint/unbound-method */
import { Test, TestingModule } from '@nestjs/testing';
import { PrivilegesGuard } from '../../common/guards/privileges.guard';
import { SupabaseAuthGuard } from '../../common/guards/supabase-auth.guard';
import type { ChangePasswordDto } from './dto/change-password.dto';
import type { CreateUserDto } from './dto/create-user.dto';
import type { UpdateUserDto } from './dto/update-user.dto';
import { UserController } from './user.controller';
import { UserService } from './user.service';

describe('UserController', () => {
  let controller: UserController;
  let service: jest.Mocked<UserService>;

  beforeEach(async () => {
    const serviceMock: Partial<jest.Mocked<UserService>> = {
      create: jest.fn(),
      listUsers: jest.fn(),
      getUserById: jest.fn(),
      update: jest.fn(),
      remove: jest.fn(),
      importUsersFromExcel: jest.fn(),
      changePassword: jest.fn(),
      resetPassword: jest.fn(),
    };

    const moduleBuilder = Test.createTestingModule({
      controllers: [UserController],
      providers: [{ provide: UserService, useValue: serviceMock }],
    });

    const module: TestingModule = await moduleBuilder
      .overrideGuard(SupabaseAuthGuard)
      .useValue({ canActivate: () => true as const })
      .overrideGuard(PrivilegesGuard)
      .useValue({ canActivate: () => true as const })
      .compile();

    controller = module.get<UserController>(UserController);
    service = module.get<UserService>(UserService) as jest.Mocked<UserService>;
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  it('create should call service.create', async () => {
    const dto: CreateUserDto = {
      name: 'John',
      lastName: 'Doe',
      username: 'a@b.c',
      password: 'secret',
      roleId: 1,
    };
    await controller.create(dto);
    expect(service.create).toHaveBeenCalledWith(dto);
  });

  it('findAll should call service.listUsers with parsed pagination/filter', async () => {
    const query: Record<string, string> = { page: '2', size: '5', name: 'foo' };
    await controller.findAll(query);
    expect(service.listUsers).toHaveBeenCalled();
  });

  it('findOne should call service.getUserById', async () => {
    await controller.findOne(9);
    expect(service.getUserById).toHaveBeenCalledWith(9);
  });

  it('update should call service.update', async () => {
    const dto: UpdateUserDto = { name: 'z' };
    await controller.update(3, dto);
    expect(service.update).toHaveBeenCalledWith(3, { name: 'z' });
  });

  it('remove should call service.remove', async () => {
    await controller.remove(4);
    expect(service.remove).toHaveBeenCalledWith(4);
  });

  it('import should call service.importUsersFromExcel', async () => {
    // crear un “file” solo con buffer, tipado sin usar `any`
    const file = { buffer: Buffer.from('excel') } as Pick<
      Express.Multer.File,
      'buffer'
    > as Express.Multer.File;

    await controller.import(file);
    expect(service.importUsersFromExcel).toHaveBeenCalled();
  });

  it('changePassword should call service.changePassword', async () => {
    const dto: ChangePasswordDto = {
      currentPassword: 'a',
      newPassword: 'b',
      confirmPassword: 'b',
    };
    await controller.changePassword(1, dto);
    expect(service.changePassword).toHaveBeenCalledWith(1, dto);
  });

  it('resetPassword should call service.resetPassword', async () => {
    await controller.resetPassword(2);
    expect(service.resetPassword).toHaveBeenCalledWith(2);
  });
});
