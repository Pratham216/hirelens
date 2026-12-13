import { clearNotifications } from "@controller/hirelens/dashboard/clear-notifications.controller";
import {
  getFavorites,
  toggleFavorite,
} from "@controller/hirelens/dashboard/favorites.controller";
import { getNotifications } from "@controller/hirelens/dashboard/get-notifications.controller";
import { getNotificationsUnreadCount } from "@controller/hirelens/dashboard/get-notifications-unread-count.controller";
import { markNotificationsRead } from "@controller/hirelens/dashboard/mark-notifications-read.controller";
import {
  markNotificationsReadSchema,
  notificationsQuerySchema,
  toggleFavoriteSchema,
} from "@hirelens/contracts/rest-dashboard";
import { authedRoute } from "@utils/authed-route.util";
import { Router } from "express";

const router = Router();

authedRoute(router, "get", "/favorites", {}, getFavorites);
authedRoute(
  router,
  "post",
  "/favorites/toggle",
  { body: toggleFavoriteSchema },
  toggleFavorite
);

authedRoute(
  router,
  "get",
  "/notifications/unread-count",
  {},
  getNotificationsUnreadCount
);
authedRoute(
  router,
  "get",
  "/notifications",
  { query: notificationsQuerySchema },
  getNotifications
);
authedRoute(
  router,
  "post",
  "/notifications/mark-read",
  { body: markNotificationsReadSchema },
  markNotificationsRead
);
authedRoute(router, "delete", "/notifications", {}, clearNotifications);

export default router;
