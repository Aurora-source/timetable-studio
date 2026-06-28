import type { RequestHandler } from "express";

import {
  databaseIdSchema,
  notificationListQuerySchema,
} from "../../database/database.schemas.js";
import { asyncHandler } from "../../utils/async-handler.js";
import { sendData } from "../../utils/http-response.js";
import { getSchoolScopeFromRequest } from "../../utils/school-scope.js";
import { notificationsService } from "./notifications.service.js";

export const listNotificationsController: RequestHandler = asyncHandler(
  async (request, response) => {
    const query = notificationListQuerySchema.parse(request.query);
    const notifications = await notificationsService.listNotifications(
      request.auth?.userId ?? "",
      query,
      getSchoolScopeFromRequest(request),
    );

    sendData(response, request, notifications);
  },
);

export const markNotificationReadController: RequestHandler = asyncHandler(
  async (request, response) => {
    const notificationId = databaseIdSchema.parse(request.params.id);
    const notification = await notificationsService.markNotificationRead(
      request.auth?.userId ?? "",
      notificationId,
    );

    sendData(response, request, notification);
  },
);
