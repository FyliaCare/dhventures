import {
  Entity,
  PrimaryColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { ChatRoom } from './chat-room.entity';

@Entity('chat_messages')
export class ChatMessage {
  @PrimaryColumn('uuid')
  id: string;

  @Column({ name: 'chat_room_id' })
  chatRoomId: string;

  @ManyToOne(() => ChatRoom, (room) => room.messages)
  @JoinColumn({ name: 'chat_room_id' })
  chatRoom: ChatRoom;

  @Column({ name: 'sender_id' })
  senderId: string;

  @Column({ name: 'sender_name' })
  senderName: string;

  @Column({
    type: 'enum',
    enum: ['customer', 'admin', 'system'],
    name: 'sender_role',
  })
  senderRole: 'customer' | 'admin' | 'system';

  @Column('text')
  message: string;

  @Column({ type: 'boolean', default: false })
  read: boolean;

  @Column({ type: 'jsonb', nullable: true })
  attachments?: {
    url: string;
    type: string;
    name: string;
  }[];

  @CreateDateColumn({ name: 'timestamp' })
  timestamp: Date;
}
