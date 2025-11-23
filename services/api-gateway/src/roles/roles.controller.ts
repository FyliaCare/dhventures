import { Controller, Get, Post, Put, Delete, Body, Param, Query, UseGuards } from '@nestjs/common';
import { RolesService } from './roles.service';
import { Role } from './role.entity';
import { Permission, PermissionCategory } from './permission.entity';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('roles')
@UseGuards(JwtAuthGuard)
export class RolesController {
  constructor(private readonly rolesService: RolesService) {}

  // ============ ROLES ============

  @Post()
  async createRole(@Body() body: {
    name: string;
    displayName: string;
    description?: string;
    level?: number;
    permissionIds?: string[];
  }): Promise<Role> {
    return this.rolesService.createRole(body);
  }

  @Get()
  async getAllRoles(@Query('includeInactive') includeInactive?: string): Promise<Role[]> {
    return this.rolesService.findAllRoles(includeInactive === 'true');
  }

  @Get('statistics')
  async getStatistics(): Promise<any> {
    return this.rolesService.getRoleStatistics();
  }

  @Get(':id')
  async getRole(@Param('id') id: string): Promise<Role> {
    return this.rolesService.findRoleById(id);
  }

  @Put(':id')
  async updateRole(
    @Param('id') id: string,
    @Body() body: {
      displayName?: string;
      description?: string;
      level?: number;
      isActive?: boolean;
      permissionIds?: string[];
    },
  ): Promise<Role> {
    return this.rolesService.updateRole(id, body);
  }

  @Delete(':id')
  async deleteRole(@Param('id') id: string): Promise<{ message: string }> {
    await this.rolesService.deleteRole(id);
    return { message: 'Role deleted successfully' };
  }

  @Get(':id/users')
  async getUsersWithRole(@Param('id') id: string): Promise<any[]> {
    return this.rolesService.getUsersWithRole(id);
  }

  // ============ PERMISSIONS ============

  @Post('permissions')
  async createPermission(@Body() body: {
    name: string;
    displayName: string;
    description?: string;
    category: PermissionCategory;
    resource: string;
    action: string;
  }): Promise<Permission> {
    return this.rolesService.createPermission(body);
  }

  @Get('permissions/all')
  async getAllPermissions(): Promise<Permission[]> {
    return this.rolesService.findAllPermissions();
  }

  @Get('permissions/category/:category')
  async getPermissionsByCategory(@Param('category') category: PermissionCategory): Promise<Permission[]> {
    return this.rolesService.findPermissionsByCategory(category);
  }

  @Post(':id/permissions')
  async assignPermissions(
    @Param('id') id: string,
    @Body() body: { permissionIds: string[] },
  ): Promise<Role> {
    return this.rolesService.assignPermissionsToRole(id, body.permissionIds);
  }

  @Delete(':id/permissions')
  async removePermissions(
    @Param('id') id: string,
    @Body() body: { permissionIds: string[] },
  ): Promise<Role> {
    return this.rolesService.removePermissionsFromRole(id, body.permissionIds);
  }

  // ============ USER ROLE ASSIGNMENT ============

  @Post('users/:userId/assign')
  async assignRoleToUser(
    @Param('userId') userId: string,
    @Body() body: { roleName: string },
  ): Promise<any> {
    return this.rolesService.assignRoleToUser(userId, body.roleName);
  }

  @Delete('users/:userId/remove')
  async removeRoleFromUser(
    @Param('userId') userId: string,
    @Body() body: { roleName: string },
  ): Promise<any> {
    return this.rolesService.removeRoleFromUser(userId, body.roleName);
  }

  @Put('users/:userId/roles')
  async setUserRoles(
    @Param('userId') userId: string,
    @Body() body: { roleNames: string[] },
  ): Promise<any> {
    return this.rolesService.setUserRoles(userId, body.roleNames);
  }

  // ============ BULK OPERATIONS ============

  @Post('bulk/assign')
  async bulkAssignRole(@Body() body: { userIds: string[]; roleName: string }): Promise<{ updated: number }> {
    return this.rolesService.bulkAssignRole(body.userIds, body.roleName);
  }

  @Post('bulk/remove')
  async bulkRemoveRole(@Body() body: { userIds: string[]; roleName: string }): Promise<{ updated: number }> {
    return this.rolesService.bulkRemoveRole(body.userIds, body.roleName);
  }

  // ============ INITIALIZATION ============

  @Post('initialize')
  async initializeDefaults(): Promise<{ message: string }> {
    await this.rolesService.initializeDefaults();
    return { message: 'Default roles and permissions initialized' };
  }
}
