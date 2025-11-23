import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { UsersService } from './users.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { User, UserRole, KYCStatus } from '../entities/user.entity';
import { UpdateProfileDto } from './dto/update-profile.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { AddressDto } from './dto/address.dto';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';

@ApiTags('users')
@ApiBearerAuth()
@Controller('users')
@UseGuards(JwtAuthGuard, RolesGuard)
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get()
  @Roles('admin')
  @ApiOperation({ summary: 'Get all users (admin only)' })
  async findAll(
    @Query('page') page: number = 1,
    @Query('limit') limit: number = 50,
    @Query('role') role?: UserRole,
    @Query('kycStatus') kycStatus?: KYCStatus,
    @Query('isEmailVerified') isEmailVerified?: boolean,
  ) {
    return this.usersService.findAll(
      page,
      limit,
      { role, kycStatus, isEmailVerified },
    );
  }

  @Get('me')
  @ApiOperation({ summary: 'Get current user profile' })
  async getProfile(@CurrentUser() user: User) {
    return this.usersService.findById(user.id);
  }

  @Get(':id')
  @Roles('admin')
  @ApiOperation({ summary: 'Get user by ID (admin only)' })
  async findOne(@Param('id') id: string) {
    return this.usersService.findById(id);
  }

  @Put('me')
  @ApiOperation({ summary: 'Update current user profile' })
  async updateProfile(@CurrentUser() user: User, @Body() updateDto: UpdateProfileDto) {
    return this.usersService.update(user.id, updateDto);
  }

  @Put(':id')
  @Roles('admin')
  @ApiOperation({ summary: 'Update user by ID (admin only)' })
  async update(@Param('id') id: string, @Body() updateDto: UpdateUserDto) {
    return this.usersService.update(id, updateDto);
  }

  @Delete(':id')
  @Roles('admin')
  @HttpCode(HttpStatus.NO_CONTENT)
  async remove(@Param('id') id: string) {
    await this.usersService.remove(id);
  }

  // Address management
  @Post('me/addresses')
  @ApiOperation({ summary: 'Add a new address' })
  async addAddress(@CurrentUser() user: User, @Body() addressDto: AddressDto) {
    return this.usersService.addAddress(user.id, addressDto);
  }

  @Put('me/addresses/:addressId')
  @ApiOperation({ summary: 'Update an existing address' })
  async updateAddress(
    @CurrentUser() user: User,
    @Param('addressId') addressId: string,
    @Body() addressDto: AddressDto,
  ) {
    return this.usersService.updateAddress(user.id, addressId, addressDto);
  }

  @Delete('me/addresses/:addressId')
  @HttpCode(HttpStatus.NO_CONTENT)
  async removeAddress(
    @CurrentUser() user: User,
    @Param('addressId') addressId: string,
  ) {
    await this.usersService.deleteAddress(user.id, addressId);
  }

  // Admin endpoints
  @Put(':id/kyc')
  @Roles('admin')
  async updateKYC(
    @Param('id') id: string,
    @Body('kycStatus') kycStatus: string,
    @Body('reason') reason?: string,
  ) {
    return this.usersService.updateKYCStatus(id, { 
      kycStatus: kycStatus as any,
      reason 
    });
  }

  @Post(':id/verify-email')
  @Roles('admin')
  async verifyEmail(@Param('id') id: string) {
    return this.usersService.verifyEmail(id);
  }

  @Post(':id/verify-phone')
  @Roles('admin')
  async verifyPhone(@Param('id') id: string) {
    return this.usersService.verifyPhone(id);
  }
}
