import {
  Injectable,
  UnauthorizedException,
  BadRequestException,
  Logger,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { UsersService } from '../users/users.service';
import { User } from '../entities/user.entity';
import * as bcrypt from 'bcrypt';

export interface LoginDto {
  email: string;
  password: string;
}

export interface RegisterDto {
  email: string;
  password: string;
  firstName?: string;
  lastName?: string;
  phone?: string;
}

export interface JwtPayload {
  sub: string; // user ID
  email: string;
  roles: string[];
}

export interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  user: Partial<User>;
}

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);

  constructor(
    private readonly usersService: UsersService,
    private readonly jwtService: JwtService,
  ) {}

  /**
   * Register new user
   */
  async register(registerDto: RegisterDto): Promise<AuthResponse> {
    // Validate password strength
    if (registerDto.password.length < 8) {
      throw new BadRequestException('Password must be at least 8 characters');
    }

    // Create user
    const user = await this.usersService.create({
      email: registerDto.email,
      password: registerDto.password,
      firstName: registerDto.firstName,
      lastName: registerDto.lastName,
      phone: registerDto.phone,
    });

    // Generate tokens
    return await this.generateAuthResponse(user);
  }

  /**
   * Login user
   */
  async login(loginDto: LoginDto): Promise<AuthResponse> {
    // Find user by email
    const user = await this.usersService.findByEmailOptional(loginDto.email);

    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }

    // Verify password
    const isPasswordValid = await this.usersService.verifyPassword(
      user,
      loginDto.password,
    );

    if (!isPasswordValid) {
      throw new UnauthorizedException('Invalid credentials');
    }

    // Update last login
    await this.usersService.updateLastLogin(user.id);

    // Generate tokens
    return await this.generateAuthResponse(user);
  }

  /**
   * Generate authentication response with tokens
   */
  private async generateAuthResponse(user: User): Promise<AuthResponse> {
    const payload: JwtPayload = {
      sub: user.id,
      email: user.email,
      roles: user.roles,
    };

    const accessToken = this.jwtService.sign(payload, {
      expiresIn: '1h',
    });

    const refreshToken = this.jwtService.sign(payload, {
      expiresIn: '7d',
    });

    // Remove sensitive data
    const { passwordHash, ...userWithoutPassword } = user;

    return {
      accessToken,
      refreshToken,
      user: userWithoutPassword,
    };
  }

  /**
   * Refresh access token
   */
  async refreshToken(refreshToken: string): Promise<AuthResponse> {
    try {
      // Verify refresh token
      const payload = this.jwtService.verify(refreshToken);

      // Get user
      const user = await this.usersService.findById(payload.sub);

      // Generate new tokens
      return await this.generateAuthResponse(user);
    } catch (error) {
      throw new UnauthorizedException('Invalid refresh token');
    }
  }

  /**
   * Validate user from JWT payload
   */
  async validateUser(payload: JwtPayload): Promise<User> {
    const user = await this.usersService.findById(payload.sub);

    if (!user) {
      throw new UnauthorizedException('User not found');
    }

    return user;
  }

  /**
   * Request password reset
   */
  async requestPasswordReset(email: string): Promise<void> {
    const user = await this.usersService.findByEmailOptional(email);

    if (!user) {
      // Don't reveal if email exists
      return;
    }

    // Generate reset token
    const resetToken = this.jwtService.sign(
      { sub: user.id, type: 'password_reset' },
      { expiresIn: '1h' },
    );

    // TODO: Send email with reset link
    // await this.emailService.sendPasswordReset(user.email, resetToken);

    this.logger.log(`Password reset requested for user: ${email}`);
  }

  /**
   * Reset password with token
   */
  async resetPassword(token: string, newPassword: string): Promise<void> {
    try {
      const payload = this.jwtService.verify(token);

      if (payload.type !== 'password_reset') {
        throw new UnauthorizedException('Invalid reset token');
      }

      // Validate password strength
      if (newPassword.length < 8) {
        throw new BadRequestException('Password must be at least 8 characters');
      }

      // Update password
      const user = await this.usersService.findById(payload.sub);
      const passwordHash = await bcrypt.hash(newPassword, 10);

      await this.usersService.update(user.id, {
        passwordHash,
      } as any);
    } catch (error) {
      if (error.name === 'TokenExpiredError') {
        throw new UnauthorizedException('Reset token has expired');
      }
      throw new UnauthorizedException('Invalid reset token');
    }
  }

  /**
   * Change password (authenticated user)
   */
  async changePassword(
    userId: string,
    currentPassword: string,
    newPassword: string,
  ): Promise<void> {
    // Validate password strength
    if (newPassword.length < 8) {
      throw new BadRequestException('Password must be at least 8 characters');
    }

    await this.usersService.updatePassword(userId, currentPassword, newPassword);
  }

  /**
   * Verify email with token
   */
  async verifyEmail(token: string): Promise<void> {
    try {
      const payload = this.jwtService.verify(token);

      if (payload.type !== 'email_verification') {
        throw new UnauthorizedException('Invalid verification token');
      }

      await this.usersService.verifyEmail(payload.sub);
    } catch (error) {
      throw new UnauthorizedException('Invalid or expired verification token');
    }
  }

  /**
   * Send email verification
   */
  async sendEmailVerification(userId: string): Promise<void> {
    const user = await this.usersService.findById(userId);

    if (user.isEmailVerified) {
      throw new BadRequestException('Email is already verified');
    }

    // Generate verification token
    const verificationToken = this.jwtService.sign(
      { sub: user.id, type: 'email_verification' },
      { expiresIn: '24h' },
    );

    // TODO: Send email with verification link
    // await this.emailService.sendEmailVerification(user.email, verificationToken);

    this.logger.log(`Email verification requested for user: ${user.email}`);
  }

  /**
   * Logout (client-side token invalidation)
   * For server-side token blacklisting, implement Redis-based token store
   */
  async logout(userId: string): Promise<void> {
    // TODO: Add token to blacklist in Redis
    // await this.redis.set(`blacklist:${userId}`, 'true', 'EX', 3600);
  }
}
