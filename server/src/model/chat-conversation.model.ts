import mongoose from "mongoose";

export interface ChatConversationDoc {
  _id: string;
  familyId: string;
  type: "direct" | "group";
  title: string | null;
  participants: string[];
  participantsKey: string;
  lastMessage: {
    content: string;
    senderId: string;
    createdAt: Date;
    attachment: {
      url: string;
      fileName: string;
      fileSize: number;
      mimeType: string;
    } | null;
  } | null;
  unreadCounts: Record<string, number>;
  isArchived: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const chatConversationSchema = new mongoose.Schema<ChatConversationDoc>(
  {
    familyId: { type: String, required: true },
    type: {
      type: String,
      enum: ["direct", "group"],
      default: "direct",
      required: true,
    },
    title: { type: String, default: null },
    participants: { type: [String], required: true },
    participantsKey: { type: String, required: true },
    lastMessage: {
      content: { type: String },
      senderId: { type: String },
      createdAt: { type: Date },
      attachment: {
        url: { type: String },
        fileName: { type: String },
        fileSize: { type: Number },
        mimeType: { type: String },
      },
    },
    unreadCounts: { type: Map, of: Number, default: () => ({}) },
    isArchived: { type: Boolean, default: false },
  },
  { timestamps: true }
);

chatConversationSchema.index({ familyId: 1, updatedAt: -1 });

chatConversationSchema.index(
  { familyId: 1, participantsKey: 1 },
  { unique: true }
);

export const ChatConversationModel = mongoose.model<ChatConversationDoc>(
  "ChatConversation",
  chatConversationSchema
);
