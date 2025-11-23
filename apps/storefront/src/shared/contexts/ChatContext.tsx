import React, { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react';
import { io, Socket } from 'socket.io-client';
import { useAuth } from './AuthContext';

export interface ChatMessage {
  id: string;
  chatRoomId: string;
  senderId: string;
  senderName: string;
  senderRole: 'customer' | 'admin' | 'system';
  message: string;
  timestamp: Date;
  read: boolean;
  attachments?: {
    url: string;
    type: string;
    name: string;
  }[];
}

export interface ChatRoom {
  id: string;
  customerId: string;
  customerName: string;
  customerEmail: string;
  status: 'active' | 'closed' | 'waiting';
  lastMessage?: ChatMessage;
  unreadCount: number;
  createdAt: Date;
  updatedAt: Date;
  assignedAdminId?: string;
  assignedAdminName?: string;
}

export interface TypingIndicator {
  chatRoomId: string;
  userId: string;
  userName: string;
  isTyping: boolean;
  senderRole?: 'customer' | 'admin' | 'system';
}

interface ChatContextType {
  // Connection state
  socket: Socket | null;
  isConnected: boolean;
  
  // Chat rooms
  chatRooms: ChatRoom[];
  activeChatRoom: ChatRoom | null;
  setActiveChatRoom: (room: ChatRoom | null) => void;
  
  // Messages
  messages: ChatMessage[];
  sendMessage: (message: string, attachments?: File[]) => Promise<void>;
  markMessagesAsRead: (chatRoomId: string) => void;
  
  // Customer chat
  customerChatOpen: boolean;
  setCustomerChatOpen: (open: boolean) => void;
  startCustomerChat: () => Promise<void>;
  
  // Admin functions
  getChatRooms: () => Promise<void>;
  assignChatToSelf: (chatRoomId: string) => Promise<void>;
  closeChat: (chatRoomId: string) => Promise<void>;
  
  // Typing indicators
  typingUsers: TypingIndicator[];
  sendTypingIndicator: (isTyping: boolean) => void;
  
  // Stats
  totalUnreadCount: number;
  activeChatsCount: number;
}

const ChatContext = createContext<ChatContextType | undefined>(undefined);

const SOCKET_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';

export function ChatProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [socket, setSocket] = useState<Socket | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  
  const [chatRooms, setChatRooms] = useState<ChatRoom[]>([]);
  const [activeChatRoom, setActiveChatRoom] = useState<ChatRoom | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  
  const [customerChatOpen, setCustomerChatOpen] = useState(false);
  const [typingUsers, setTypingUsers] = useState<TypingIndicator[]>([]);
  
  const [totalUnreadCount, setTotalUnreadCount] = useState(0);
  const [activeChatsCount, setActiveChatsCount] = useState(0);

  // Initialize Socket.IO connection
  useEffect(() => {
    if (!user) return;

    const newSocket = io(SOCKET_URL, {
      auth: {
        userId: user.id,
        userRole: user.roles.includes('admin') || user.roles.includes('super_admin') ? 'admin' : 'customer',
        userName: user.name || user.email,
      },
      transports: ['websocket', 'polling'],
    });

    newSocket.on('connect', () => {
      console.log('🟢 Chat connected');
      setIsConnected(true);
    });

    newSocket.on('disconnect', () => {
      console.log('🔴 Chat disconnected');
      setIsConnected(false);
    });

    // Listen for new messages
    newSocket.on('message', (message: ChatMessage) => {
      setMessages((prev) => [...prev, message]);
      
      // Update last message in chat room
      setChatRooms((prev) =>
        prev.map((room) =>
          room.id === message.chatRoomId
            ? { 
                ...room, 
                lastMessage: message,
                unreadCount: message.senderId !== user.id ? room.unreadCount + 1 : room.unreadCount,
                updatedAt: new Date(),
              }
            : room
        )
      );
    });

    // Listen for chat room updates
    newSocket.on('chatRoomCreated', (room: ChatRoom) => {
      setChatRooms((prev) => [room, ...prev]);
    });

    newSocket.on('chatRoomUpdated', (room: ChatRoom) => {
      setChatRooms((prev) =>
        prev.map((r) => (r.id === room.id ? room : r))
      );
    });

    // Listen for typing indicators
    newSocket.on('typing', (indicator: TypingIndicator) => {
      if (indicator.userId === user.id) return; // Don't show own typing
      
      setTypingUsers((prev) => {
        const filtered = prev.filter(
          (t) => t.chatRoomId !== indicator.chatRoomId || t.userId !== indicator.userId
        );
        return indicator.isTyping ? [...filtered, indicator] : filtered;
      });
    });

    // Listen for messages marked as read
    newSocket.on('messagesRead', ({ chatRoomId, userId }: { chatRoomId: string; userId: string }) => {
      if (userId === user.id) return;
      
      setMessages((prev) =>
        prev.map((msg) =>
          msg.chatRoomId === chatRoomId && msg.senderId === user.id
            ? { ...msg, read: true }
            : msg
        )
      );
    });

    setSocket(newSocket);

    return () => {
      newSocket.disconnect();
    };
  }, [user]);

  // Calculate stats
  useEffect(() => {
    const unread = chatRooms.reduce((sum, room) => sum + room.unreadCount, 0);
    const active = chatRooms.filter((room) => room.status === 'active').length;
    setTotalUnreadCount(unread);
    setActiveChatsCount(active);
  }, [chatRooms]);

  // Load messages when active chat room changes
  useEffect(() => {
    if (!activeChatRoom || !socket) return;

    socket.emit('joinChatRoom', activeChatRoom.id);
    socket.emit('getChatMessages', activeChatRoom.id, (msgs: ChatMessage[]) => {
      setMessages(msgs);
    });

    return () => {
      if (activeChatRoom) {
        socket.emit('leaveChatRoom', activeChatRoom.id);
      }
    };
  }, [activeChatRoom, socket]);

  const sendMessage = useCallback(
    async (message: string, attachments?: File[]) => {
      if (!socket || !activeChatRoom || !user) return;

      const messageData = {
        chatRoomId: activeChatRoom.id,
        senderId: user.id,
        senderName: user.name || user.email,
        senderRole: user.roles.includes('admin') || user.roles.includes('super_admin') ? 'admin' as const : 'customer' as const,
        message,
        attachments: attachments ? [] : undefined, // TODO: Upload attachments
      };

      socket.emit('sendMessage', messageData);
    },
    [socket, activeChatRoom, user]
  );

  const markMessagesAsRead = useCallback(
    (chatRoomId: string) => {
      if (!socket || !user) return;

      socket.emit('markMessagesAsRead', { chatRoomId, userId: user.id });

      // Update local state
      setChatRooms((prev) =>
        prev.map((room) =>
          room.id === chatRoomId ? { ...room, unreadCount: 0 } : room
        )
      );
    },
    [socket, user]
  );

  const startCustomerChat = useCallback(async () => {
    if (!socket || !user) return;

    socket.emit('startCustomerChat', {
      customerId: user.id,
      customerName: user.name || 'Guest',
      customerEmail: user.email,
    }, (room: ChatRoom) => {
      setActiveChatRoom(room);
      setChatRooms((prev) => {
        const exists = prev.find((r) => r.id === room.id);
        return exists ? prev : [room, ...prev];
      });
      setCustomerChatOpen(true);
    });
  }, [socket, user]);

  const getChatRooms = useCallback(async () => {
    if (!socket) return;

    socket.emit('getChatRooms', (rooms: ChatRoom[]) => {
      setChatRooms(rooms);
    });
  }, [socket]);

  const assignChatToSelf = useCallback(
    async (chatRoomId: string) => {
      if (!socket || !user) return;

      socket.emit('assignChat', {
        chatRoomId,
        adminId: user.id,
        adminName: user.name || user.email,
      });
    },
    [socket, user]
  );

  const closeChat = useCallback(
    async (chatRoomId: string) => {
      if (!socket) return;

      socket.emit('closeChat', chatRoomId);

      setChatRooms((prev) =>
        prev.map((room) =>
          room.id === chatRoomId ? { ...room, status: 'closed' as const } : room
        )
      );
    },
    [socket]
  );

  const sendTypingIndicator = useCallback(
    (isTyping: boolean) => {
      if (!socket || !activeChatRoom || !user) return;

      const senderRole = user.roles.includes('admin') || user.roles.includes('super_admin') ? 'admin' as const : 'customer' as const;

      socket.emit('typing', {
        chatRoomId: activeChatRoom.id,
        userId: user.id,
        userName: user.name || user.email,
        isTyping,
        senderRole,
      });
    },
    [socket, activeChatRoom, user]
  );

  const value: ChatContextType = {
    socket,
    isConnected,
    chatRooms,
    activeChatRoom,
    setActiveChatRoom,
    messages,
    sendMessage,
    markMessagesAsRead,
    customerChatOpen,
    setCustomerChatOpen,
    startCustomerChat,
    getChatRooms,
    assignChatToSelf,
    closeChat,
    typingUsers,
    sendTypingIndicator,
    totalUnreadCount,
    activeChatsCount,
  };

  return <ChatContext.Provider value={value}>{children}</ChatContext.Provider>;
}

export function useChat() {
  const context = useContext(ChatContext);
  if (context === undefined) {
    throw new Error('useChat must be used within a ChatProvider');
  }
  return context;
}
