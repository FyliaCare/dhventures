import {
  WebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
  MessageBody,
  ConnectedSocket,
  OnGatewayConnection,
  OnGatewayDisconnect,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { UseGuards } from '@nestjs/common';
import { ShipmentsService } from './shipments.service';

@WebSocketGateway({
  cors: {
    origin: process.env.FRONTEND_URL || 'http://localhost:3001',
    credentials: true,
  },
  namespace: '/shipments',
})
export class ShipmentsGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server: Server;

  private subscribedTracking: Map<string, Set<string>> = new Map(); // trackingNumber -> Set<socketId>

  constructor(private readonly shipmentsService: ShipmentsService) {}

  handleConnection(client: Socket) {
    console.log(`Client connected: ${client.id}`);
  }

  handleDisconnect(client: Socket) {
    console.log(`Client disconnected: ${client.id}`);
    
    // Clean up subscriptions
    this.subscribedTracking.forEach((sockets, trackingNumber) => {
      sockets.delete(client.id);
      if (sockets.size === 0) {
        this.subscribedTracking.delete(trackingNumber);
      }
    });
  }

  /**
   * Subscribe to tracking updates for a specific shipment
   */
  @SubscribeMessage('subscribeTracking')
  handleSubscribeTracking(
    @MessageBody() data: { trackingNumber: string },
    @ConnectedSocket() client: Socket,
  ) {
    const { trackingNumber } = data;
    
    if (!this.subscribedTracking.has(trackingNumber)) {
      this.subscribedTracking.set(trackingNumber, new Set());
    }
    
    this.subscribedTracking.get(trackingNumber)!.add(client.id);
    
    console.log(`Client ${client.id} subscribed to tracking ${trackingNumber}`);
    
    return { success: true, message: `Subscribed to tracking ${trackingNumber}` };
  }

  /**
   * Unsubscribe from tracking updates
   */
  @SubscribeMessage('unsubscribeTracking')
  handleUnsubscribeTracking(
    @MessageBody() data: { trackingNumber: string },
    @ConnectedSocket() client: Socket,
  ) {
    const { trackingNumber } = data;
    
    const sockets = this.subscribedTracking.get(trackingNumber);
    if (sockets) {
      sockets.delete(client.id);
      if (sockets.size === 0) {
        this.subscribedTracking.delete(trackingNumber);
      }
    }
    
    console.log(`Client ${client.id} unsubscribed from tracking ${trackingNumber}`);
    
    return { success: true, message: `Unsubscribed from tracking ${trackingNumber}` };
  }

  /**
   * Get latest tracking info (on-demand)
   */
  @SubscribeMessage('getTrackingUpdate')
  async handleGetTrackingUpdate(
    @MessageBody() data: { trackingNumber: string },
    @ConnectedSocket() client: Socket,
  ) {
    try {
      const shipment = await this.shipmentsService.track(data.trackingNumber);
      return { success: true, data: shipment };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }

  /**
   * Broadcast tracking update to all subscribed clients
   * Called by ShipmentsService when status changes
   */
  broadcastTrackingUpdate(trackingNumber: string, shipmentData: any) {
    const subscribedSockets = this.subscribedTracking.get(trackingNumber);
    
    if (subscribedSockets && subscribedSockets.size > 0) {
      subscribedSockets.forEach((socketId) => {
        this.server.to(socketId).emit('trackingUpdate', {
          trackingNumber,
          data: shipmentData,
          timestamp: new Date(),
        });
      });
      
      console.log(`Broadcasted tracking update for ${trackingNumber} to ${subscribedSockets.size} clients`);
    }
  }

  /**
   * Broadcast general shipment notifications
   */
  broadcastShipmentNotification(userId: string, notification: any) {
    this.server.emit('shipmentNotification', {
      userId,
      notification,
      timestamp: new Date(),
    });
  }
}
