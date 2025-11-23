import { Injectable, NotFoundException, BadRequestException, ConflictException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, In } from 'typeorm';
import { Role } from './role.entity';
import { Permission, PermissionCategory } from './permission.entity';
import { User } from '../entities/user.entity';

@Injectable()
export class RolesService {
  constructor(
    @InjectRepository(Role)
    private roleRepository: Repository<Role>,
    @InjectRepository(Permission)
    private permissionRepository: Repository<Permission>,
    @InjectRepository(User)
    private userRepository: Repository<User>,
  ) {}

  // ============ ROLES ============

  async createRole(data: {
    name: string;
    displayName: string;
    description?: string;
    level?: number;
    permissionIds?: string[];
  }): Promise<Role> {
    const existing = await this.roleRepository.findOne({ where: { name: data.name } });
    if (existing) {
      throw new ConflictException('Role with this name already exists');
    }

    const role = this.roleRepository.create({
      name: data.name,
      displayName: data.displayName,
      description: data.description,
      level: data.level || 99,
      isSystem: false,
      isActive: true,
    });

    if (data.permissionIds && data.permissionIds.length > 0) {
      role.permissions = await this.permissionRepository.findBy({ id: In(data.permissionIds) });
    }

    return this.roleRepository.save(role);
  }

  async findAllRoles(includeInactive = false): Promise<Role[]> {
    const where = includeInactive ? {} : { isActive: true };
    return this.roleRepository.find({
      where,
      relations: ['permissions'],
      order: { level: 'ASC', createdAt: 'DESC' },
    });
  }

  async findRoleById(id: string): Promise<Role> {
    const role = await this.roleRepository.findOne({
      where: { id },
      relations: ['permissions'],
    });

    if (!role) {
      throw new NotFoundException('Role not found');
    }

    return role;
  }

  async updateRole(
    id: string,
    data: {
      displayName?: string;
      description?: string;
      level?: number;
      isActive?: boolean;
      permissionIds?: string[];
    },
  ): Promise<Role> {
    const role = await this.findRoleById(id);

    if (role.isSystem) {
      throw new BadRequestException('Cannot modify system role');
    }

    if (data.displayName) role.displayName = data.displayName;
    if (data.description !== undefined) role.description = data.description;
    if (data.level !== undefined) role.level = data.level;
    if (data.isActive !== undefined) role.isActive = data.isActive;

    if (data.permissionIds) {
      role.permissions = await this.permissionRepository.findBy({ id: In(data.permissionIds) });
    }

    return this.roleRepository.save(role);
  }

  async deleteRole(id: string): Promise<void> {
    const role = await this.findRoleById(id);

    if (role.isSystem) {
      throw new BadRequestException('Cannot delete system role');
    }

    // Check if any users have this role
    const usersCount = await this.userRepository
      .createQueryBuilder('user')
      .where(':roleName = ANY(user.roles)', { roleName: role.name })
      .getCount();

    if (usersCount > 0) {
      throw new BadRequestException(`Cannot delete role assigned to ${usersCount} user(s)`);
    }

    await this.roleRepository.remove(role);
  }

  async getUsersWithRole(roleId: string): Promise<User[]> {
    const role = await this.findRoleById(roleId);
    
    return this.userRepository
      .createQueryBuilder('user')
      .where(':roleName = ANY(user.roles)', { roleName: role.name })
      .getMany();
  }

  // ============ PERMISSIONS ============

  async createPermission(data: {
    name: string;
    displayName: string;
    description?: string;
    category: PermissionCategory;
    resource: string;
    action: string;
  }): Promise<Permission> {
    const existing = await this.permissionRepository.findOne({ where: { name: data.name } });
    if (existing) {
      throw new ConflictException('Permission with this name already exists');
    }

    const permission = this.permissionRepository.create(data);
    return this.permissionRepository.save(permission);
  }

  async findAllPermissions(): Promise<Permission[]> {
    return this.permissionRepository.find({
      order: { category: 'ASC', resource: 'ASC', action: 'ASC' },
    });
  }

  async findPermissionsByCategory(category: PermissionCategory): Promise<Permission[]> {
    return this.permissionRepository.find({
      where: { category },
      order: { resource: 'ASC', action: 'ASC' },
    });
  }

  async assignPermissionsToRole(roleId: string, permissionIds: string[]): Promise<Role> {
    const role = await this.findRoleById(roleId);

    if (role.isSystem) {
      throw new BadRequestException('Cannot modify permissions of system role');
    }

    role.permissions = await this.permissionRepository.findBy({ id: In(permissionIds) });
    return this.roleRepository.save(role);
  }

  async removePermissionsFromRole(roleId: string, permissionIds: string[]): Promise<Role> {
    const role = await this.findRoleById(roleId);

    if (role.isSystem) {
      throw new BadRequestException('Cannot modify permissions of system role');
    }

    role.permissions = role.permissions.filter(p => !permissionIds.includes(p.id));
    return this.roleRepository.save(role);
  }

  // ============ USER ROLE ASSIGNMENT ============

  async assignRoleToUser(userId: string, roleName: string): Promise<User> {
    const user = await this.userRepository.findOne({ where: { id: userId } });
    if (!user) {
      throw new NotFoundException('User not found');
    }

    const role = await this.roleRepository.findOne({ where: { name: roleName } });
    if (!role) {
      throw new NotFoundException('Role not found');
    }

    if (!role.isActive) {
      throw new BadRequestException('Cannot assign inactive role');
    }

    if (!user.roles.includes(roleName as any)) {
      user.roles.push(roleName as any);
      return this.userRepository.save(user);
    }

    return user;
  }

  async removeRoleFromUser(userId: string, roleName: string): Promise<User> {
    const user = await this.userRepository.findOne({ where: { id: userId } });
    if (!user) {
      throw new NotFoundException('User not found');
    }

    user.roles = user.roles.filter(r => r !== roleName as any);
    
    // Ensure user has at least 'customer' role
    if (user.roles.length === 0) {
      user.roles = ['customer' as any];
    }

    return this.userRepository.save(user);
  }

  async setUserRoles(userId: string, roleNames: string[]): Promise<User> {
    const user = await this.userRepository.findOne({ where: { id: userId } });
    if (!user) {
      throw new NotFoundException('User not found');
    }

    // Validate all roles exist and are active
    const roles = await this.roleRepository.find({ where: { name: In(roleNames) } });
    
    if (roles.length !== roleNames.length) {
      throw new BadRequestException('One or more roles not found');
    }

    const inactiveRoles = roles.filter(r => !r.isActive);
    if (inactiveRoles.length > 0) {
      throw new BadRequestException('Cannot assign inactive role(s)');
    }

    user.roles = roleNames as any[];
    return this.userRepository.save(user);
  }

  // ============ BULK OPERATIONS ============

  async bulkAssignRole(userIds: string[], roleName: string): Promise<{ updated: number }> {
    const role = await this.roleRepository.findOne({ where: { name: roleName } });
    if (!role || !role.isActive) {
      throw new BadRequestException('Role not found or inactive');
    }

    const users = await this.userRepository.findBy({ id: In(userIds) });
    let updated = 0;

    for (const user of users) {
      if (!user.roles.includes(roleName as any)) {
        user.roles.push(roleName as any);
        await this.userRepository.save(user);
        updated++;
      }
    }

    return { updated };
  }

  async bulkRemoveRole(userIds: string[], roleName: string): Promise<{ updated: number }> {
    const users = await this.userRepository.findBy({ id: In(userIds) });
    let updated = 0;

    for (const user of users) {
      const originalLength = user.roles.length;
      user.roles = user.roles.filter(r => r !== roleName as any);
      
      // Ensure user has at least 'customer' role
      if (user.roles.length === 0) {
        user.roles = ['customer' as any];
      }

      if (user.roles.length !== originalLength) {
        await this.userRepository.save(user);
        updated++;
      }
    }

    return { updated };
  }

  // ============ STATISTICS ============

  async getRoleStatistics(): Promise<any> {
    const roles = await this.findAllRoles(true);
    const stats = {
      totalRoles: roles.length,
      activeRoles: roles.filter(r => r.isActive).length,
      systemRoles: roles.filter(r => r.isSystem).length,
      customRoles: roles.filter(r => !r.isSystem).length,
      roleDistribution: [] as any[],
    };

    for (const role of roles) {
      const count = await this.userRepository
        .createQueryBuilder('user')
        .where(':roleName = ANY(user.roles)', { roleName: role.name })
        .getCount();

      stats.roleDistribution.push({
        roleId: role.id,
        roleName: role.name,
        displayName: role.displayName,
        userCount: count,
        permissionCount: role.permissions.length,
      });
    }

    return stats;
  }

  // ============ INITIALIZE DEFAULT ROLES & PERMISSIONS ============

  async initializeDefaults(): Promise<void> {
    // Create default permissions if they don't exist
    const defaultPermissions = [
      // User Management
      { name: 'users:create', displayName: 'Create Users', category: PermissionCategory.USER_MANAGEMENT, resource: 'users', action: 'create' },
      { name: 'users:read', displayName: 'View Users', category: PermissionCategory.USER_MANAGEMENT, resource: 'users', action: 'read' },
      { name: 'users:update', displayName: 'Update Users', category: PermissionCategory.USER_MANAGEMENT, resource: 'users', action: 'update' },
      { name: 'users:delete', displayName: 'Delete Users', category: PermissionCategory.USER_MANAGEMENT, resource: 'users', action: 'delete' },
      
      // Product Management
      { name: 'products:create', displayName: 'Create Products', category: PermissionCategory.PRODUCT_MANAGEMENT, resource: 'products', action: 'create' },
      { name: 'products:read', displayName: 'View Products', category: PermissionCategory.PRODUCT_MANAGEMENT, resource: 'products', action: 'read' },
      { name: 'products:update', displayName: 'Update Products', category: PermissionCategory.PRODUCT_MANAGEMENT, resource: 'products', action: 'update' },
      { name: 'products:delete', displayName: 'Delete Products', category: PermissionCategory.PRODUCT_MANAGEMENT, resource: 'products', action: 'delete' },
      
      // Order Management
      { name: 'orders:read', displayName: 'View Orders', category: PermissionCategory.ORDER_MANAGEMENT, resource: 'orders', action: 'read' },
      { name: 'orders:update', displayName: 'Update Orders', category: PermissionCategory.ORDER_MANAGEMENT, resource: 'orders', action: 'update' },
      { name: 'orders:cancel', displayName: 'Cancel Orders', category: PermissionCategory.ORDER_MANAGEMENT, resource: 'orders', action: 'cancel' },
      { name: 'orders:refund', displayName: 'Refund Orders', category: PermissionCategory.ORDER_MANAGEMENT, resource: 'orders', action: 'refund' },
      
      // Inventory Management
      { name: 'inventory:read', displayName: 'View Inventory', category: PermissionCategory.INVENTORY_MANAGEMENT, resource: 'inventory', action: 'read' },
      { name: 'inventory:update', displayName: 'Update Inventory', category: PermissionCategory.INVENTORY_MANAGEMENT, resource: 'inventory', action: 'update' },
      
      // Financial
      { name: 'financial:read', displayName: 'View Financial Data', category: PermissionCategory.FINANCIAL, resource: 'financial', action: 'read' },
      { name: 'financial:reports', displayName: 'Generate Reports', category: PermissionCategory.FINANCIAL, resource: 'financial', action: 'reports' },
      
      // Reviews
      { name: 'reviews:moderate', displayName: 'Moderate Reviews', category: PermissionCategory.REVIEWS, resource: 'reviews', action: 'moderate' },
      { name: 'reviews:delete', displayName: 'Delete Reviews', category: PermissionCategory.REVIEWS, resource: 'reviews', action: 'delete' },
      
      // System Settings
      { name: 'settings:read', displayName: 'View Settings', category: PermissionCategory.SYSTEM_SETTINGS, resource: 'settings', action: 'read' },
      { name: 'settings:update', displayName: 'Update Settings', category: PermissionCategory.SYSTEM_SETTINGS, resource: 'settings', action: 'update' },
    ];

    for (const permData of defaultPermissions) {
      const existing = await this.permissionRepository.findOne({ where: { name: permData.name } });
      if (!existing) {
        await this.permissionRepository.save(this.permissionRepository.create(permData));
      }
    }

    // Create default roles if they don't exist
    const allPermissions = await this.permissionRepository.find();
    
    const adminRole = await this.roleRepository.findOne({ where: { name: 'admin' } });
    if (!adminRole) {
      await this.roleRepository.save(this.roleRepository.create({
        name: 'admin',
        displayName: 'Administrator',
        description: 'Full system access',
        level: 0,
        isSystem: true,
        permissions: allPermissions,
      }));
    }
  }
}
