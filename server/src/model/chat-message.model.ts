import mongoose from "mongoose";

export interface ChatMessageDoc {
  _id: string;
  conversationId: string;
  senderId: string;
  content: string;
  readBy: string[];
  deliveredBy: string[];
  attachment: {
    url: string;
    fileName: string;
    fileSize: number;
    mimeType: string;
  } | null;
  deletedAt: Date | null;
  /** Users who chose "Delete for me"; the message is left out of their history. */
  hiddenFor: string[];
  createdAt: Date;
  updatedAt: Date;
}

const chatMessageSchema = new mongoose.Schema<ChatMessageDoc>(
  {
    conversationId: { type: String, required: true },
    senderId: { type: String, required: true },
    content: { type: String, default: "" },
    readBy: { type: [String], default: [] },
    deliveredBy: { type: [String], default: [] },
    deletedAt: { type: Date, default: null },
    hiddenFor: { type: [String], default: [] },
    attachment: {
      url: { type: String },
      fileName: { type: String },
      fileSize: { type: Number },
      mimeType: { type: String },
    },
  },
  { timestamps: true }
);

chatMessageSchema.index({ conversationId: 1, _id: -1 });

export const ChatMessageModel = mongoose.model<ChatMessageDoc>(
  "ChatMessage",
  chatMessageSchema
);
