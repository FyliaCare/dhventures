import { IsString, IsNotEmpty, IsEnum, IsOptional, IsArray } from 'class-validator';

export class StartChatDto {
  @IsString()
  @IsNotEmpty()
  customerId: string;

  @IsString()
  @IsNotEmpty()
  customerName: string;

  @IsString()
  @IsNotEmpty()
  customerEmail: string;
}

export class CreateMessageDto {
  @IsString()
  @IsNotEmpty()
  chatRoomId: string;

  @IsString()
  @IsNotEmpty()
  senderId: string;

  @IsString()
  @IsNotEmpty()
  senderName: string;

  @IsEnum(['customer', 'admin', 'system'])
  senderRole: 'customer' | 'admin' | 'system';

  @IsString()
  @IsNotEmpty()
  message: string;

  @IsOptional()
  @IsArray()
  attachments?: {
    url: string;
    type: string;
    name: string;
  }[];
}

export class AssignChatDto {
  @IsString()
  @IsNotEmpty()
  chatRoomId: string;

  @IsString()
  @IsNotEmpty()
  adminId: string;

  @IsString()
  @IsNotEmpty()
  adminName: string;
}
