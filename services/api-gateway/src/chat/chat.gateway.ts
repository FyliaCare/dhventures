import { 
  WebSocketGateway, 
  WebSocketServer, 
  SubscribeMessage, 
  OnGatewayConnection, 
  OnGatewayDisconnect,
  ConnectedSocket,
  MessageBody,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { Logger, UseGuards } from '@nestjs/common';
import { ChatService } from './chat.service';
import { CreateMessageDto, StartChatDto, AssignChatDto } from './dto/chat.dto';

@WebSocketGateway({
  cors: {
    origin: process.env.FRONTEND_URL || 'http://localhost:3001',
    credentials: true,
  },
  namespace: '/',
})
export class ChatGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server: Server;

  private readonly logger = new Logger(ChatGateway.name);
  private userSockets = new Map<string, string>(); // userId -> socketId

  constructor(private readonly chatService: ChatService) {}

  async handleConnection(client: Socket) {
    try {
      const { userId, userRole, userName } = client.handshake.auth;
      
      if (!userId) {
        this.logger.warn('Connection rejected: No userId provided');
        client.disconnect();
        return;
      }

      this.userSockets.set(userId, client.id);
      this.logger.log(`Client connected: ${userId} (${userName}), role: ${userRole}`);

      // Join user to their personal room
      client.join(`user:${userId}`);

      // If admin, join admin room to receive all chat notifications
      if (userRole === 'admin' || userRole === 'super_admin') {
        client.join('admins');
        
        // Send current chat rooms to admin
        const chatRooms = await this.chatService.getAllChatRooms();
        client.emit('chatRoomsUpdate', chatRooms);
      }

      // Rejoin active chat rooms
      const activeChats = await this.chatService.getUserActiveChats(userId);
      for (const chat of activeChats) {
        client.join(`chat:${chat.id}`);
      }
    } catch (error) {
      this.logger.error('Connection error:', error);
      client.disconnect();
    }
  }

  async handleDisconnect(client: Socket) {
    try {
      const { userId, userName } = client.handshake.auth;
      this.userSockets.delete(userId);
      this.logger.log(`Client disconnected: ${userId} (${userName})`);
    } catch (error) {
      this.logger.error('Disconnect error:', error);
    }
  }

  @SubscribeMessage('startCustomerChat')
  async handleStartChat(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: StartChatDto,
  ) {
    try {
      const chatRoom = await this.chatService.createOrGetChatRoom(data);
      
      // Join the chat room
      client.join(`chat:${chatRoom.id}`);

      // Notify admins of new chat
      this.server.to('admins').emit('chatRoomCreated', chatRoom);

      return chatRoom;
    } catch (error) {
      this.logger.error('Error starting chat:', error);
      throw error;
    }
  }

  @SubscribeMessage('sendMessage')
  async handleSendMessage(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: CreateMessageDto,
  ) {
    try {
      const message = await this.chatService.createMessage(data);

      // Broadcast message to everyone in the chat room
      this.server.to(`chat:${data.chatRoomId}`).emit('message', message);

      // Update chat room's last message
      const updatedRoom = await this.chatService.updateChatRoomLastMessage(
        data.chatRoomId,
        message,
      );

      // Notify admins of updated chat room
      if (updatedRoom) {
        this.server.to('admins').emit('chatRoomUpdated', updatedRoom);
      }

      return message;
    } catch (error) {
      this.logger.error('Error sending message:', error);
      throw error;
    }
  }

  @SubscribeMessage('joinChatRoom')
  async handleJoinRoom(
    @ConnectedSocket() client: Socket,
    @MessageBody() chatRoomId: string,
  ) {
    try {
      client.join(`chat:${chatRoomId}`);
      this.logger.log(`Client joined chat room: ${chatRoomId}`);
    } catch (error) {
      this.logger.error('Error joining room:', error);
    }
  }

  @SubscribeMessage('leaveChatRoom')
  async handleLeaveRoom(
    @ConnectedSocket() client: Socket,
    @MessageBody() chatRoomId: string,
  ) {
    try {
      client.leave(`chat:${chatRoomId}`);
      this.logger.log(`Client left chat room: ${chatRoomId}`);
    } catch (error) {
      this.logger.error('Error leaving room:', error);
    }
  }

  @SubscribeMessage('getChatMessages')
  async handleGetMessages(
    @ConnectedSocket() client: Socket,
    @MessageBody() chatRoomId: string,
  ) {
    try {
      const messages = await this.chatService.getChatMessages(chatRoomId);
      return messages;
    } catch (error) {
      this.logger.error('Error getting messages:', error);
      throw error;
    }
  }

  @SubscribeMessage('getChatRooms')
  async handleGetChatRooms(@ConnectedSocket() client: Socket) {
    try {
      const chatRooms = await this.chatService.getAllChatRooms();
      return chatRooms;
    } catch (error) {
      this.logger.error('Error getting chat rooms:', error);
      throw error;
    }
  }

  @SubscribeMessage('assignChat')
  async handleAssignChat(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: AssignChatDto,
  ) {
    try {
      const chatRoom = await this.chatService.assignChat(
        data.chatRoomId,
        data.adminId,
        data.adminName,
      );

      if (!chatRoom) {
        throw new Error('Chat room not found');
      }

      // Notify all admins
      this.server.to('admins').emit('chatRoomUpdated', chatRoom);

      // Send system message
      const systemMessage = await this.chatService.createSystemMessage(
        data.chatRoomId,
        `${data.adminName} joined the conversation`,
      );
      this.server.to(`chat:${data.chatRoomId}`).emit('message', systemMessage);

      return chatRoom;
    } catch (error) {
      this.logger.error('Error assigning chat:', error);
      throw error;
    }
  }

  @SubscribeMessage('closeChat')
  async handleCloseChat(
    @ConnectedSocket() client: Socket,
    @MessageBody() chatRoomId: string,
  ) {
    try {
      const chatRoom = await this.chatService.closeChat(chatRoomId);

      if (!chatRoom) {
        throw new Error('Chat room not found');
      }

      // Notify all participants
      this.server.to(`chat:${chatRoomId}`).emit('chatRoomUpdated', chatRoom);

      // Send system message
      const systemMessage = await this.chatService.createSystemMessage(
        chatRoomId,
        'Chat conversation has been closed',
      );
      this.server.to(`chat:${chatRoomId}`).emit('message', systemMessage);

      return chatRoom;
    } catch (error) {
      this.logger.error('Error closing chat:', error);
      throw error;
    }
  }

  @SubscribeMessage('typing')
  handleTyping(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { chatRoomId: string; userId: string; userName: string; isTyping: boolean; senderRole?: string },
  ) {
    try {
      // Broadcast typing indicator to others in the room
      client.to(`chat:${data.chatRoomId}`).emit('typing', data);
    } catch (error) {
      this.logger.error('Error handling typing:', error);
    }
  }

  @SubscribeMessage('markMessagesAsRead')
  async handleMarkAsRead(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { chatRoomId: string; userId: string },
  ) {
    try {
      await this.chatService.markMessagesAsRead(data.chatRoomId, data.userId);

      // Notify sender that messages were read
      this.server.to(`chat:${data.chatRoomId}`).emit('messagesRead', data);
    } catch (error) {
      this.logger.error('Error marking messages as read:', error);
    }
  }
}
