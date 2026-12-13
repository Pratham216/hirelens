import { getCoRecruiters } from "@controller/chat/co-recruiters.controller";
import { createConversation } from "@controller/chat/conversations-create.controller";
import { deleteConversation } from "@controller/chat/conversations-delete.controller";
import { listConversations } from "@controller/chat/conversations-list.controller";
import { sendMessage } from "@controller/chat/messages-create.controller";
import { deleteMessage } from "@controller/chat/messages-delete.controller";
import { hideMessage } from "@controller/chat/messages-hide.controller";
import { getMessages } from "@controller/chat/messages-list.controller";
import { markMessagesRead } from "@controller/chat/messages-mark-read.controller";
import {
  conversationIdParamsSchema,
  createConversationBodySchema,
  listMessagesQuerySchema,
  sendMessageBodySchema,
} from "@hirelens/contracts/rest-chat";
import { authedRoute } from "@utils/authed-route.util";
import { Router } from "express";

const router = Router();

authedRoute(router, "get", "/co-recruiters", {}, getCoRecruiters);

authedRoute(router, "get", "/conversations", {}, listConversations);
authedRoute(
  router,
  "post",
  "/conversations",
  { body: createConversationBodySchema },
  createConversation
);
authedRoute(
  router,
  "delete",
  "/conversations/:id",
  { params: conversationIdParamsSchema },
  deleteConversation
);

authedRoute(
  router,
  "get",
  "/conversations/:id/messages",
  { params: conversationIdParamsSchema, query: listMessagesQuerySchema },
  getMessages
);
authedRoute(
  router,
  "post",
  "/conversations/:id/messages",
  { params: conversationIdParamsSchema, body: sendMessageBodySchema },
  sendMessage
);
authedRoute(router, "delete", "/conversations/:id/messages/:messageId", {}, deleteMessage);
authedRoute(router, "post", "/conversations/:id/messages/:messageId/hide", {}, hideMessage);
authedRoute(
  router,
  "patch",
  "/conversations/:id/read",
  { params: conversationIdParamsSchema },
  markMessagesRead
);

export default router;
