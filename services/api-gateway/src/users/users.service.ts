import {
  Injectable,
  NotFoundException,
  ConflictException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { User, UserRole, KYCStatus } from '../entities/user.entity';
import { Address } from '../entities/address.entity';

export interface CreateUserDto {
  email: string;
  password: string;
  firstName?: string;
  lastName?: string;
  phone?: string;
  roles?: UserRole[];
}

export interface UpdateUserDto {
  firstName?: string;
  lastName?: string;
  phone?: string;
  preferences?: Record<string, any>;
}

export interface UpdateKYCDto {
  kycStatus: KYCStatus;
  reason?: string;
}

@Injectable()
export class UsersService {
  private readonly SALT_ROUNDS = 10;

  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    @InjectRepository(Address)
    private readonly addressRepository: Repository<Address>,
  ) {}

  /**
   * Create a new user with hashed password
   */
  async create(createUserDto: CreateUserDto): Promise<User> {
    // Check if email already exists
    const existingUser = await this.userRepository.findOne({
      where: { email: createUserDto.email },
    });

    if (existingUser) {
      throw new ConflictException('Email already registered');
    }

    // Hash password
    const passwordHash = await bcrypt.hash(
      createUserDto.password,
      this.SALT_ROUNDS,
    );

    // Create user
    const user = this.userRepository.create({
      email: createUserDto.email,
      passwordHash,
      firstName: createUserDto.firstName,
      lastName: createUserDto.lastName,
      phone: createUserDto.phone,
      roles: createUserDto.roles || [UserRole.CUSTOMER],
      kycStatus: KYCStatus.NOT_SUBMITTED,
      isEmailVerified: false,
      isPhoneVerified: false,
    });

    return await this.userRepository.save(user);
  }

  /**
   * Find user by ID
   */
  async findById(id: string): Promise<User> {
    const user = await this.userRepository.findOne({
      where: { id },
      relations: ['addresses', 'orders'],
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    return user;
  }

  /**
   * Find user by email
   */
  async findByEmail(email: string): Promise<User> {
    const user = await this.userRepository.findOne({
      where: { email },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    return user;
  }

  /**
   * Find user by email (without throwing error)
   */
  async findByEmailOptional(email: string): Promise<User | null> {
    return await this.userRepository.findOne({
      where: { email },
    });
  }

  /**
   * Update user profile
   */
  async update(id: string, updateUserDto: UpdateUserDto): Promise<User> {
    const user = await this.findById(id);

    Object.assign(user, updateUserDto);

    return await this.userRepository.save(user);
  }

  /**
   * Update user password
   */
  async updatePassword(
    id: string,
    currentPassword: string,
    newPassword: string,
  ): Promise<void> {
    const user = await this.findById(id);

    // Verify current password
    const isValid = await bcrypt.compare(currentPassword, user.passwordHash);
    if (!isValid) {
      throw new BadRequestException('Current password is incorrect');
    }

    // Hash new password
    user.passwordHash = await bcrypt.hash(newPassword, this.SALT_ROUNDS);

    await this.userRepository.save(user);
  }

  /**
   * Verify password for authentication
   */
  async verifyPassword(user: User, password: string): Promise<boolean> {
    return await bcrypt.compare(password, user.passwordHash);
  }

  /**
   * Update email verification status
   */
  async verifyEmail(id: string): Promise<User> {
    const user = await this.findById(id);
    user.isEmailVerified = true;
    return await this.userRepository.save(user);
  }

  /**
   * Update phone verification status
   */
  async verifyPhone(id: string): Promise<User> {
    const user = await this.findById(id);
    user.isPhoneVerified = true;
    return await this.userRepository.save(user);
  }

  /**
   * Update KYC status (admin only)
   */
  async updateKYCStatus(id: string, updateKYCDto: UpdateKYCDto): Promise<User> {
    const user = await this.findById(id);
    user.kycStatus = updateKYCDto.kycStatus;
    return await this.userRepository.save(user);
  }

  /**
   * Update last login timestamp
   */
  async updateLastLogin(id: string): Promise<void> {
    await this.userRepository.update(id, {
      lastLoginAt: new Date(),
    });
  }

  /**
   * Get user addresses
   */
  async getAddresses(userId: string): Promise<Address[]> {
    return await this.addressRepository.find({
      where: { userId },
      order: { isDefault: 'DESC', createdAt: 'DESC' },
    });
  }

  /**
   * Add address to user
   */
  async addAddress(userId: string, addressData: Partial<Address>): Promise<Address> {
    // Verify user exists
    await this.findById(userId);

    // If this is set as default, unset other defaults
    if (addressData.isDefault) {
      await this.addressRepository.update(
        { userId, isDefault: true },
        { isDefault: false },
      );
    }

    const address = this.addressRepository.create({
      ...addressData,
      userId,
    });

    return await this.addressRepository.save(address);
  }

  /**
   * Update address
   */
  async updateAddress(
    userId: string,
    addressId: string,
    addressData: Partial<Address>,
  ): Promise<Address> {
    const address = await this.addressRepository.findOne({
      where: { id: addressId, userId },
    });

    if (!address) {
      throw new NotFoundException('Address not found');
    }

    // If setting as default, unset other defaults
    if (addressData.isDefault) {
      await this.addressRepository.update(
        { userId, isDefault: true, id: Not(addressId) },
        { isDefault: false },
      );
    }

    Object.assign(address, addressData);

    return await this.addressRepository.save(address);
  }

  /**
   * Delete address (soft delete)
   */
  async deleteAddress(userId: string, addressId: string): Promise<void> {
    const address = await this.addressRepository.findOne({
      where: { id: addressId, userId },
    });

    if (!address) {
      throw new NotFoundException('Address not found');
    }

    await this.addressRepository.softDelete(addressId);
  }

  /**
   * Soft delete user
   */
  async remove(id: string): Promise<void> {
    const user = await this.findById(id);
    await this.userRepository.softDelete(id);
  }

  /**
   * List users with pagination (admin only)
   */
  async findAll(
    page: number = 1,
    limit: number = 50,
    filters?: {
      role?: UserRole;
      kycStatus?: KYCStatus;
      isEmailVerified?: boolean;
    },
  ): Promise<{ data: User[]; total: number; page: number; limit: number }> {
    const query = this.userRepository.createQueryBuilder('user');

    if (filters?.role) {
      query.andWhere(':role = ANY(user.roles)', { role: filters.role });
    }

    if (filters?.kycStatus) {
      query.andWhere('user.kycStatus = :kycStatus', {
        kycStatus: filters.kycStatus,
      });
    }

    if (filters?.isEmailVerified !== undefined) {
      query.andWhere('user.isEmailVerified = :isEmailVerified', {
        isEmailVerified: filters.isEmailVerified,
      });
    }

    const [data, total] = await query
      .skip((page - 1) * limit)
      .take(limit)
      .orderBy('user.createdAt', 'DESC')
      .getManyAndCount();

    return { data, total, page, limit };
  }
}

// Missing import for Not operator
import { Not } from 'typeorm';
