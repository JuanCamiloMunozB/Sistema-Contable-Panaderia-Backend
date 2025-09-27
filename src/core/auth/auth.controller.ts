import { Body, Controller, Get, Param, ParseIntPipe, Post } from '@nestjs/common';
import { AuthService } from './auth.service';
import { LoginDto } from './dto/login.dto';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('login')
  login(@Body() loginDto: LoginDto) {
    return this.authService.login(loginDto);
  }

  @Post('logout/:userId')
  logout(@Param('userId', ParseIntPipe) userId: number) {
    // TODO: add auth guards
    return this.authService.logout(userId);
  }

  @Post('refresh')
  refreshToken(@Body('token') token: string) {
    return this.authService.refreshToken(token);
  }

  @Get('roles')
  listRoles() {
    // TODO: add auth guards
    return this.authService.listRoles();
  }

  @Get('roles/:id')
  getRole(@Param('id', ParseIntPipe) id: number) {
    // TODO: add auth guards
    return this.authService.getRole(id);
  }

  @Get('privileges')
  listPrivileges() {
    // TODO: add auth guards
    return this.authService.listPrivileges();
  }

  @Get('privileges/:id')
  getPrivilege(@Param('id', ParseIntPipe) id: number) {
    // TODO: add auth guards
    return this.authService.getPrivilege(id);
  }

  @Post('users/:userId/roles/:roleId')
  assignRoleToUser(
    @Param('userId', ParseIntPipe) userId: number,
    @Param('roleId', ParseIntPipe) roleId: number
  ) {
    // TODO: add auth guards
    return this.authService.assignRoleToUser(userId, roleId);
  }

  @Post('users/:userId/roles/:roleId/remove')
  removeRoleFromUser(
    @Param('userId', ParseIntPipe) userId: number,
    @Param('roleId', ParseIntPipe) roleId: number
  ) {
    // TODO: add auth guards
    return this.authService.removeRoleFromUser(userId, roleId);
  }

  @Post('roles/:roleId/privileges/:privilegeId')
  assignPrivilegeToRole(
    @Param('roleId', ParseIntPipe) roleId: number,
    @Param('privilegeId', ParseIntPipe) privilegeId: number
  ) {
    // TODO: add auth guards
    return this.authService.assignPrivilegeToRole(roleId, privilegeId);
  }

  @Post('roles/:roleId/privileges/:privilegeId/remove')
  removePrivilegeFromRole(
    @Param('roleId', ParseIntPipe) roleId: number,
    @Param('privilegeId', ParseIntPipe) privilegeId: number
  ) {
    // TODO: add auth guards
    return this.authService.removePrivilegeFromRole(roleId, privilegeId);
  }

  @Get('users/:userId/privileges/:privilegeName/check')
  hasPrivilege(
    @Param('userId', ParseIntPipe) userId: number,
    @Param('privilegeName') privilegeName: string
  ) {
    // TODO: add auth guards
    return this.authService.hasPrivilege(userId, privilegeName);
  }
}
