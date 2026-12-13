import type { ChatMessage } from "@/types/chat";

export function getChatMessagePreview(
  message: Pick<ChatMessage, "content" | "attachment"> | null | undefined
): string {
  if (!message) {
    return "";
  }
  if (message.content) {
    return message.content;
  }
  if (message.attachment) {
    return message.attachment.fileName;
  }
  return "";
}
