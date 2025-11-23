import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ChatRoom } from './entities/chat-room.entity';
import { ChatMessage } from './entities/chat-message.entity';
import { StartChatDto, CreateMessageDto } from './dto/chat.dto';
import { v4 as uuidv4 } from 'uuid';

@Injectable()
export class ChatService {
  private readonly logger = new Logger(ChatService.name);

  constructor(
    @InjectRepository(ChatRoom)
    private chatRoomRepository: Repository<ChatRoom>,
    @InjectRepository(ChatMessage)
    private chatMessageRepository: Repository<ChatMessage>,
  ) {}

  async createOrGetChatRoom(data: StartChatDto): Promise<ChatRoom> {
    // Check if customer already has an active chat
    let chatRoom = await this.chatRoomRepository.findOne({
      where: {
        customerId: data.customerId,
        status: 'active',
      },
      relations: ['messages'],
    });

    if (!chatRoom) {
      // Create new chat room
      chatRoom = this.chatRoomRepository.create({
        id: uuidv4(),
        customerId: data.customerId,
        customerName: data.customerName,
        customerEmail: data.customerEmail,
        status: 'waiting',
        unreadCount: 0,
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      await this.chatRoomRepository.save(chatRoom);

      // Create welcome message
      const welcomeMessage = await this.createSystemMessage(
        chatRoom.id,
        'Welcome! An agent will be with you shortly.',
      );
      chatRoom.lastMessage = welcomeMessage;
      await this.chatRoomRepository.save(chatRoom);
    }

    return chatRoom;
  }

  async createMessage(data: CreateMessageDto): Promise<ChatMessage> {
    const message = this.chatMessageRepository.create({
      id: uuidv4(),
      chatRoomId: data.chatRoomId,
      senderId: data.senderId,
      senderName: data.senderName,
      senderRole: data.senderRole,
      message: data.message,
      read: false,
      timestamp: new Date(),
      attachments: data.attachments || [],
    });

    return this.chatMessageRepository.save(message);
  }

  async createSystemMessage(chatRoomId: string, message: string): Promise<ChatMessage> {
    const systemMessage = this.chatMessageRepository.create({
      id: uuidv4(),
      chatRoomId,
      senderId: 'system',
      senderName: 'System',
      senderRole: 'system',
      message,
      read: true,
      timestamp: new Date(),
    });

    return this.chatMessageRepository.save(systemMessage);
  }

  async getChatMessages(chatRoomId: string): Promise<ChatMessage[]> {
    return this.chatMessageRepository.find({
      where: { chatRoomId },
      order: { timestamp: 'ASC' },
    });
  }

  async getAllChatRooms(): Promise<ChatRoom[]> {
    return this.chatRoomRepository.find({
      relations: ['lastMessage'],
      order: { updatedAt: 'DESC' },
    });
  }

  async getUserActiveChats(userId: string): Promise<ChatRoom[]> {
    return this.chatRoomRepository.find({
      where: [
        { customerId: userId, status: 'active' },
        { assignedAdminId: userId, status: 'active' },
      ],
    });
  }

  async updateChatRoomLastMessage(
    chatRoomId: string,
    message: ChatMessage,
  ): Promise<ChatRoom | null> {
    const chatRoom = await this.chatRoomRepository.findOne({
      where: { id: chatRoomId },
    });

    if (chatRoom) {
      chatRoom.lastMessage = message;
      chatRoom.updatedAt = new Date();
      
      // Increment unread count if message is from customer
      if (message.senderRole === 'customer') {
        chatRoom.unreadCount = (chatRoom.unreadCount || 0) + 1;
      }

      return this.chatRoomRepository.save(chatRoom);
    }

    return null;
  }

  async assignChat(
    chatRoomId: string,
    adminId: string,
    adminName: string,
  ): Promise<ChatRoom | null> {
    const chatRoom = await this.chatRoomRepository.findOne({
      where: { id: chatRoomId },
    });

    if (chatRoom) {
      chatRoom.assignedAdminId = adminId;
      chatRoom.assignedAdminName = adminName;
      chatRoom.status = 'active';
      chatRoom.updatedAt = new Date();

      return this.chatRoomRepository.save(chatRoom);
    }

    return null;
  }

  async closeChat(chatRoomId: string): Promise<ChatRoom | null> {
    const chatRoom = await this.chatRoomRepository.findOne({
      where: { id: chatRoomId },
    });

    if (chatRoom) {
      chatRoom.status = 'closed';
      chatRoom.updatedAt = new Date();

      return this.chatRoomRepository.save(chatRoom);
    }

    return null;
  }

  async markMessagesAsRead(chatRoomId: string, userId: string): Promise<void> {
    await this.chatMessageRepository
      .createQueryBuilder()
      .update(ChatMessage)
      .set({ read: true })
      .where('chatRoomId = :chatRoomId', { chatRoomId })
      .andWhere('senderId != :userId', { userId })
      .execute();

    // Reset unread count for chat room
    const chatRoom = await this.chatRoomRepository.findOne({
      where: { id: chatRoomId },
    });

    if (chatRoom) {
      chatRoom.unreadCount = 0;
      await this.chatRoomRepository.save(chatRoom);
    }
  }
}
