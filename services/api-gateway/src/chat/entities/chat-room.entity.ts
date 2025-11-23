import {
  Entity,
  PrimaryColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  OneToMany,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { ChatMessage } from './chat-message.entity';

@Entity('chat_rooms')
export class ChatRoom {
  @PrimaryColumn('uuid')
  id: string;

  @Column({ name: 'customer_id' })
  customerId: string;

  @Column({ name: 'customer_name' })
  customerName: string;

  @Column({ name: 'customer_email' })
  customerEmail: string;

  @Column({
    type: 'enum',
    enum: ['active', 'closed', 'waiting'],
    default: 'waiting',
  })
  status: 'active' | 'closed' | 'waiting';

  @Column({ name: 'assigned_admin_id', nullable: true })
  assignedAdminId?: string;

  @Column({ name: 'assigned_admin_name', nullable: true })
  assignedAdminName?: string;

  @Column({ name: 'unread_count', default: 0 })
  unreadCount: number;

  @ManyToOne(() => ChatMessage, { nullable: true })
  @JoinColumn({ name: 'last_message_id' })
  lastMessage?: ChatMessage;

  @OneToMany(() => ChatMessage, (message) => message.chatRoom)
  messages: ChatMessage[];

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}
