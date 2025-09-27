import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Post,
  Put,
  Query,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { plainToInstance } from 'class-transformer';
import { RequirePrivileges } from '../../common/decorators/require-privileges.decorator';
import { PaginationDto } from '../../common/dto/pagination.dto';
import { PrivilegesGuard } from '../../common/guards/privileges.guard';
import { SupabaseAuthGuard } from '../../common/guards/supabase-auth.guard';
import { ChangePasswordDto } from './dto/change-password.dto';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { UserFilterDto } from './dto/user-filter.dto';
import { UserService } from './user.service';

@Controller('user')
@UseGuards(SupabaseAuthGuard, PrivilegesGuard)
export class UserController {
  constructor(private readonly userService: UserService) {}

  @Post()
  @RequirePrivileges('MANAGE_USERS')
  create(@Body() createUserDto: CreateUserDto) {
    return this.userService.create(createUserDto);
  }

  @Get()
  @RequirePrivileges('MANAGE_USERS')
  findAll(@Query() query: Record<string, string> = {}) {
    // Pagination: defaults
    const pagination: PaginationDto = {
      page: query.page ? Number(query.page) : 1,
      size: query.size ? Number(query.size) : 10,
    };

    // Filter: convierte solo campos permitidos por el DTO
    const filter = plainToInstance(UserFilterDto, query, {
      enableImplicitConversion: true,
      excludeExtraneousValues: true,
    });

    return this.userService.listUsers(filter, pagination);
  }

  @Get(':id')
  @RequirePrivileges('MANAGE_USERS')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.userService.getUserById(id);
  }

  @Put(':id')
  @RequirePrivileges('MANAGE_USERS')
  update(@Param('id', ParseIntPipe) id: number, @Body() updateUserDto: UpdateUserDto) {
    return this.userService.update(id, updateUserDto);
  }

  @Delete(':id')
  @RequirePrivileges('MANAGE_USERS')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.userService.remove(id);
  }

  @Post('import')
  @RequirePrivileges('MANAGE_USERS')
  @UseInterceptors(FileInterceptor('file'))
  import(@UploadedFile() file: Express.Multer.File) {
    return this.userService.importUsersFromExcel(file?.buffer);
  }

  @Post(':id/change-password')
  @RequirePrivileges('MANAGE_USERS')
  changePassword(@Param('id', ParseIntPipe) id: number, @Body() dto: ChangePasswordDto) {
    return this.userService.changePassword(id, dto);
  }

  @Post(':id/reset-password')
  @RequirePrivileges('MANAGE_USERS')
  resetPassword(@Param('id', ParseIntPipe) id: number) {
    return this.userService.resetPassword(id);
  }
}
