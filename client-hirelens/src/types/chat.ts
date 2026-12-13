export interface ChatConversation {
  _id: string;
  familyId: string;
  type: "direct" | "group";
  title: string | null;
  participants: string[];
  lastMessage: {
    content: string;
    senderId: string;
    createdAt: string;
    attachment: ChatAttachment | null;
  } | null;
  unreadCounts: Record<string, number>;
  isArchived: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ChatAttachment {
  url: string;
  fileName: string;
  fileSize: number;
  mimeType: string;
}

export interface FileTypeVisual {
  badge: string;
  tileClass: string;
  textClass: string;
}

export interface ChatMessage {
  _id: string;
  conversationId: string;
  senderId: string;
  content: string;
  readBy: string[];
  deliveredBy: string[];
  attachment: ChatAttachment | null;
  deletedAt?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface CoRecruiter {
  _id: string;
  email: string;

  name: string;

  role: string;
}

export interface TypingEvent {
  conversationId: string;
  userId: string;
}

export interface UnreadBadgeUpdate {
  conversationId: string;
  unreadCount: number;
}

export interface DeliveryReceipt {
  conversationId: string;
  userId: string;
}
