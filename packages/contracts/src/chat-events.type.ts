export const CHAT_SOCKET_EVENTS = {
  JOIN_JOB: "join_job",
  LEAVE_JOB: "leave_job",
  JOIN_CONVERSATION: "join_conversation",
  LEAVE_CONVERSATION: "leave_conversation",
  JOIN_TASK: "join_task",
  LEAVE_TASK: "leave_task",
  SEND_MESSAGE: "send_message",
  MESSAGE_RECEIVED: "message_received",
  TYPING_START: "typing_start",
  TYPING_STOP: "typing_stop",
  MARK_READ: "mark_read",

  NEW_MESSAGE: "new_message",
  MESSAGE_DELETED: "message_deleted",
  UNREAD_BADGE_UPDATE: "unread_badge_update",
  DELIVERY_RECEIPT: "delivery_receipt",
  READ_RECEIPT: "read_receipt",
  ERROR: "error",
} as const;

export type ChatSocketEvent =
  (typeof CHAT_SOCKET_EVENTS)[keyof typeof CHAT_SOCKET_EVENTS];
