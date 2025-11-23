import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn, UpdateDateColumn, ManyToMany } from 'typeorm';
import { Role } from './role.entity';

export enum PermissionCategory {
  USER_MANAGEMENT = 'user_management',
  PRODUCT_MANAGEMENT = 'product_management',
  ORDER_MANAGEMENT = 'order_management',
  INVENTORY_MANAGEMENT = 'inventory_management',
  FINANCIAL = 'financial',
  SHIPPING = 'shipping',
  MARKETING = 'marketing',
  REVIEWS = 'reviews',
  ANALYTICS = 'analytics',
  SYSTEM_SETTINGS = 'system_settings',
}

@Entity('permissions')
export class Permission {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ unique: true })
  name: string; // e.g., 'users:create', 'products:update'

  @Column()
  displayName: string;

  @Column({ type: 'text', nullable: true })
  description: string;

  @Column({
    type: 'varchar',
    default: PermissionCategory.SYSTEM_SETTINGS,
  })
  category: PermissionCategory;

  @Column()
  resource: string; // e.g., 'users', 'products', 'orders'

  @Column()
  action: string; // e.g., 'create', 'read', 'update', 'delete', 'approve'

  @ManyToMany(() => Role, role => role.permissions)
  roles: Role[];

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}
