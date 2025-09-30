import { Body, Controller, Get, Param, ParseIntPipe, Post, UseGuards } from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiBody,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { Public } from '../../common/decorators/public.decorator';
import { RequirePrivileges } from '../../common/decorators/require-privileges.decorator';
import { SupabaseAuthGuard } from '../../supabase/guards/supabase-auth.guard';
import { AuthService } from './auth.service';
import { LoginDto } from './dto/login.dto';
import { PrivilegesGuard } from './guards/privileges.guard';

@ApiTags('auth')
@Controller('auth')
@UseGuards(SupabaseAuthGuard, PrivilegesGuard)
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Public()
  @Post('login')
  @ApiOperation({ summary: 'Login (Supabase email/password)' })
  @ApiBody({ type: LoginDto })
  @ApiOkResponse({
    description: 'Tokens',
    schema: { example: { accessToken: '...', refreshToken: '...' } },
  })
  @ApiUnauthorizedResponse({ description: 'Invalid credentials' })
  login(@Body() loginDto: LoginDto) {
    return this.authService.login(loginDto);
  }

  @Public()
  @Post('refresh')
  @ApiOperation({ summary: 'Refrescar access token con refresh token' })
  @ApiBody({ schema: { properties: { token: { type: 'string' } } } })
  @ApiOkResponse({ schema: { example: { accessToken: '...' } } })
  @ApiUnauthorizedResponse({ description: 'Invalid refresh token' })
  refreshToken(@Body('token') token: string) {
    return this.authService.refreshToken(token);
  }

  @Post('logout/:userId')
  @ApiBearerAuth('bearer')
  @ApiUnauthorizedResponse({ description: 'Missing/invalid token' })
  @ApiOperation({ summary: 'Logout (server-side signOut no-op)' })
  @ApiParam({ name: 'userId', type: Number })
  @ApiOkResponse({ description: 'Sin contenido' })
  logout(@Param('userId', ParseIntPipe) userId: number) {
    return this.authService.logout(userId);
  }

  @Get('roles')
  @RequirePrivileges('MANAGE_USERS')
  @ApiBearerAuth('bearer')
  @ApiOperation({ summary: 'Listar roles' })
  @ApiOkResponse({ description: 'Lista de roles' })
  listRoles() {
    return this.authService.listRoles();
  }

  @Get('roles/:id')
  @RequirePrivileges('MANAGE_USERS')
  @ApiBearerAuth('bearer')
  @ApiOperation({ summary: 'Obtener rol por id' })
  @ApiParam({ name: 'id', type: Number })
  @ApiOkResponse({ description: 'Rol' })
  getRole(@Param('id', ParseIntPipe) id: number) {
    return this.authService.getRole(id);
  }

  @Get('privileges')
  @RequirePrivileges('MANAGE_USERS')
  @ApiBearerAuth('bearer')
  @ApiOperation({ summary: 'Listar privilegios' })
  @ApiOkResponse({ description: 'Lista de privilegios' })
  listPrivileges() {
    return this.authService.listPrivileges();
  }

  @Get('privileges/:id')
  @RequirePrivileges('MANAGE_USERS')
  @ApiBearerAuth('bearer')
  @ApiOperation({ summary: 'Obtener privilegio por id' })
  @ApiParam({ name: 'id', type: Number })
  @ApiOkResponse({ description: 'Privilegio' })
  getPrivilege(@Param('id', ParseIntPipe) id: number) {
    return this.authService.getPrivilege(id);
  }

  @Post('users/:userId/roles/:roleId')
  @RequirePrivileges('MANAGE_USERS')
  @ApiBearerAuth('bearer')
  @ApiOperation({ summary: 'Asignar rol a usuario' })
  @ApiParam({ name: 'userId', type: Number })
  @ApiParam({ name: 'roleId', type: Number })
  @ApiOkResponse({ description: 'OK' })
  assignRoleToUser(
    @Param('userId', ParseIntPipe) userId: number,
    @Param('roleId', ParseIntPipe) roleId: number
  ) {
    return this.authService.assignRoleToUser(userId, roleId);
  }

  @Post('users/:userId/roles/:roleId/remove')
  @RequirePrivileges('MANAGE_USERS')
  @ApiBearerAuth('bearer')
  @ApiOperation({ summary: 'Remover rol de usuario' })
  @ApiParam({ name: 'userId', type: Number })
  @ApiParam({ name: 'roleId', type: Number })
  @ApiOkResponse({ description: 'OK' })
  removeRoleFromUser(
    @Param('userId', ParseIntPipe) userId: number,
    @Param('roleId', ParseIntPipe) roleId: number
  ) {
    return this.authService.removeRoleFromUser(userId, roleId);
  }

  @Post('roles/:roleId/privileges/:privilegeId')
  @RequirePrivileges('MANAGE_USERS')
  @ApiBearerAuth('bearer')
  @ApiOperation({ summary: 'Asignar privilegio a rol' })
  @ApiParam({ name: 'roleId', type: Number })
  @ApiParam({ name: 'privilegeId', type: Number })
  @ApiOkResponse({ description: 'OK' })
  assignPrivilegeToRole(
    @Param('roleId', ParseIntPipe) roleId: number,
    @Param('privilegeId', ParseIntPipe) privilegeId: number
  ) {
    return this.authService.assignPrivilegeToRole(roleId, privilegeId);
  }

  @Post('roles/:roleId/privileges/:privilegeId/remove')
  @RequirePrivileges('MANAGE_USERS')
  @ApiBearerAuth('bearer')
  @ApiOperation({ summary: 'Remover privilegio de rol' })
  @ApiParam({ name: 'roleId', type: Number })
  @ApiParam({ name: 'privilegeId', type: Number })
  @ApiOkResponse({ description: 'OK' })
  removePrivilegeFromRole(
    @Param('roleId', ParseIntPipe) roleId: number,
    @Param('privilegeId', ParseIntPipe) privilegeId: number
  ) {
    return this.authService.removePrivilegeFromRole(roleId, privilegeId);
  }

  @Get('users/:userId/privileges/:privilegeName/check')
  @RequirePrivileges('MANAGE_USERS')
  @ApiBearerAuth('bearer')
  @ApiOperation({ summary: 'Verificar privilegio de usuario' })
  @ApiParam({ name: 'userId', type: Number })
  @ApiParam({ name: 'privilegeName', type: String })
  @ApiOkResponse({ description: 'true/false', schema: { example: true } })
  hasPrivilege(
    @Param('userId', ParseIntPipe) userId: number,
    @Param('privilegeName') privilegeName: string
  ) {
    return this.authService.hasPrivilege(userId, privilegeName);
  }
}
