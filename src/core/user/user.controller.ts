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
import {
  ApiBearerAuth,
  ApiBody,
  ApiConsumes,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiQuery,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { plainToInstance } from 'class-transformer';
import { RequirePrivileges } from '../../common/decorators/require-privileges.decorator';
import { PaginationDto } from '../../common/dto/pagination.dto';
import { SupabaseAuthGuard } from '../../supabase/guards/supabase-auth.guard';
import { PrivilegesGuard } from '../auth/guards/privileges.guard';
import { ChangePasswordDto } from './dto/change-password.dto';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { UserFilterDto } from './dto/user-filter.dto';
import { UserService } from './user.service';

@ApiTags('user')
@ApiBearerAuth('bearer')
@ApiUnauthorizedResponse({ description: 'Missing/invalid token' })
@Controller('user')
@UseGuards(SupabaseAuthGuard, PrivilegesGuard)
export class UserController {
  constructor(private readonly userService: UserService) {}

  @Post()
  @RequirePrivileges('MANAGE_USERS')
  @ApiOperation({ summary: 'Crear usuario' })
  @ApiBody({ type: CreateUserDto })
  @ApiOkResponse({ description: 'Usuario creado' })
  create(@Body() createUserDto: CreateUserDto) {
    return this.userService.create(createUserDto);
  }

  @Get()
  @RequirePrivileges('MANAGE_USERS')
  @ApiOperation({ summary: 'Listar usuarios (paginado + filtros)' })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'size', required: false, type: Number })
  @ApiQuery({ name: 'search', required: false, type: String })
  @ApiQuery({ name: 'name', required: false, type: String })
  @ApiQuery({ name: 'lastName', required: false, type: String })
  @ApiQuery({ name: 'roleId', required: false, type: Number })
  @ApiOkResponse({ description: 'Página de usuarios' })
  findAll(@Query() query: Record<string, string> = {}) {
    const pagination: PaginationDto = {
      page: query.page ? Number(query.page) : 1,
      size: query.size ? Number(query.size) : 10,
    };
    const filter = plainToInstance(UserFilterDto, query, {
      enableImplicitConversion: true,
      excludeExtraneousValues: true,
    });
    return this.userService.listUsers(filter, pagination);
  }

  @Get(':id')
  @RequirePrivileges('MANAGE_USERS')
  @ApiOperation({ summary: 'Obtener usuario por id' })
  @ApiParam({ name: 'id', type: Number })
  @ApiOkResponse({ description: 'Usuario' })
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.userService.getUserById(id);
  }

  @Put(':id')
  @RequirePrivileges('MANAGE_USERS')
  @ApiOperation({ summary: 'Actualizar usuario' })
  @ApiParam({ name: 'id', type: Number })
  @ApiBody({ type: UpdateUserDto })
  @ApiOkResponse({ description: 'Usuario actualizado' })
  update(@Param('id', ParseIntPipe) id: number, @Body() updateUserDto: UpdateUserDto) {
    return this.userService.update(id, updateUserDto);
  }

  @Delete(':id')
  @RequirePrivileges('MANAGE_USERS')
  @ApiOperation({ summary: 'Eliminar usuario' })
  @ApiParam({ name: 'id', type: Number })
  @ApiOkResponse({ description: 'Sin contenido' })
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.userService.remove(id);
  }

  @Post('import')
  @RequirePrivileges('MANAGE_USERS')
  @UseInterceptors(FileInterceptor('file'))
  @ApiOperation({ summary: 'Importar usuarios desde Excel' })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: { file: { type: 'string', format: 'binary' } },
    },
  })
  @ApiOkResponse({
    description: 'Resultado de importación',
    schema: {
      example: { created: 3, skipped: 1, errors: [{ row: 7, reason: '...' }] },
    },
  })
  import(@UploadedFile() file: Express.Multer.File) {
    return this.userService.importUsersFromExcel(file?.buffer);
  }

  @Post(':id/change-password')
  @RequirePrivileges('MANAGE_USERS')
  @ApiOperation({ summary: 'Cambiar contraseña' })
  @ApiParam({ name: 'id', type: Number })
  @ApiBody({ type: ChangePasswordDto })
  @ApiOkResponse({ description: 'OK' })
  changePassword(@Param('id', ParseIntPipe) id: number, @Body() dto: ChangePasswordDto) {
    return this.userService.changePassword(id, dto);
  }

  @Post(':id/reset-password')
  @RequirePrivileges('MANAGE_USERS')
  @ApiOperation({ summary: 'Reset de contraseña (enlace Supabase)' })
  @ApiParam({ name: 'id', type: Number })
  @ApiOkResponse({ description: 'OK' })
  resetPassword(@Param('id', ParseIntPipe) id: number) {
    return this.userService.resetPassword(id);
  }
}
