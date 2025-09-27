import { Body, Controller, Get, Param, ParseIntPipe, Post, UseGuards } from '@nestjs/common';
import { AuthService } from './auth.service';
import { Public } from './decorators/public.decorator';
import { RequirePrivileges } from './decorators/require-privileges.decorator';
import { RequireRoles } from './decorators/require-roles.decorator';
import { LoginDto } from './dto/login.dto';
import { PrivilegesGuard } from './guards/privileges.guard';
import { RolesGuard } from './guards/roles.guard';
import { SupabaseAuthGuard } from './guards/supabase-auth.guard';

@Controller('auth')
@UseGuards(SupabaseAuthGuard, RolesGuard, PrivilegesGuard)
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  // Público
  @Public() 
  @Post('login')
  login(@Body() loginDto: LoginDto) {
    return this.authService.login(loginDto);
  }

  // Público (usa refresh token)
  @Public()
  @Post('refresh')
  refreshToken(@Body('token') token: string) {
    return this.authService.refreshToken(token);
  }

  // Autenticado (cierre de sesión client-side; no exige rol/privilegio)
  @Post('logout/:userId')
  logout(@Param('userId', ParseIntPipe) userId: number) {
    return this.authService.logout(userId);
  }

  // Solo admin o privilegio de lectura de catálogos de seguridad
  @Get('roles')
  @RequireRoles('admin')
  @RequirePrivileges('MANAGE_USERS')
  listRoles() {
    return this.authService.listRoles();
  }

  @Get('roles/:id')
  @RequireRoles('admin')
  @RequirePrivileges('MANAGE_USERS')
  getRole(@Param('id', ParseIntPipe) id: number) {
    return this.authService.getRole(id);
  }

  @Get('privileges')
  @RequireRoles('admin')
  @RequirePrivileges('MANAGE_USERS')
  listPrivileges() {
    return this.authService.listPrivileges();
  }

  @Get('privileges/:id')
  @RequireRoles('admin')
  @RequirePrivileges('MANAGE_USERS')
  getPrivilege(@Param('id', ParseIntPipe) id: number) {
    return this.authService.getPrivilege(id);
  }

  // Administración de roles/privilegios
  @Post('users/:userId/roles/:roleId')
  @RequireRoles('admin')
  @RequirePrivileges('MANAGE_USERS')
  assignRoleToUser(
    @Param('userId', ParseIntPipe) userId: number,
    @Param('roleId', ParseIntPipe) roleId: number
  ) {
    return this.authService.assignRoleToUser(userId, roleId);
  }

  @Post('users/:userId/roles/:roleId/remove')
  @RequireRoles('admin')
  @RequirePrivileges('MANAGE_USERS')
  removeRoleFromUser(
    @Param('userId', ParseIntPipe) userId: number,
    @Param('roleId', ParseIntPipe) roleId: number
  ) {
    return this.authService.removeRoleFromUser(userId, roleId);
  }

  @Post('roles/:roleId/privileges/:privilegeId')
  @RequireRoles('admin')
  @RequirePrivileges('MANAGE_USERS')
  assignPrivilegeToRole(
    @Param('roleId', ParseIntPipe) roleId: number,
    @Param('privilegeId', ParseIntPipe) privilegeId: number
  ) {
    return this.authService.assignPrivilegeToRole(roleId, privilegeId);
  }

  @Post('roles/:roleId/privileges/:privilegeId/remove')
  @RequireRoles('admin')
  @RequirePrivileges('MANAGE_USERS')
  removePrivilegeFromRole(
    @Param('roleId', ParseIntPipe) roleId: number,
    @Param('privilegeId', ParseIntPipe) privilegeId: number
  ) {
    return this.authService.removePrivilegeFromRole(roleId, privilegeId);
  }

  // Consulta de privilegio
  @Get('users/:userId/privileges/:privilegeName/check')
  @RequireRoles('admin')
  @RequirePrivileges('MANAGE_USERS')
  hasPrivilege(
    @Param('userId', ParseIntPipe) userId: number,
    @Param('privilegeName') privilegeName: string
  ) {
    return this.authService.hasPrivilege(userId, privilegeName);
  }
}
