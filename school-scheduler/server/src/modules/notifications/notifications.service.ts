import type { NotificationType } from "@prisma/client";

import { getPrisma } from "../../config/prisma.js";
import type { NotificationListQueryInput } from "../../database/database.schemas.js";
import { ApiError } from "../../utils/api-error.js";
import { emitRealtimeEvent } from "../../utils/realtime.js";
import type { SchoolScope } from "../../utils/school-scope.js";

export const notificationsService = {
  createNotification: async ({
    message,
    schoolId,
    title,
    type = "Info",
    userId,
  }: {
    message: string;
    schoolId?: string | null;
    title: string;
    type?: NotificationType;
    userId: string;
  }) => {
    const prisma = await getPrisma();
    const notification = await prisma.notification.create({
      data: {
        message,
        schoolId,
        title,
        type,
        userId,
      },
    });

    emitRealtimeEvent("notification.created", notification);

    return notification;
  },

  createAdminNotifications: async ({
    message,
    schoolId,
    title,
    type = "Request",
  }: {
    message: string;
    schoolId?: string | null;
    title: string;
    type?: NotificationType;
  }) => {
    const prisma = await getPrisma();
    const admins = await prisma.user.findMany({
      select: {
        id: true,
      },
      where: {
        isActive: true,
        role: {
          in: ["Admin", "SuperAdmin"],
        },
      },
    });

    return Promise.all(
      admins.map((admin) =>
        notificationsService.createNotification({
          message,
          schoolId,
          title,
          type,
          userId: admin.id,
        }),
      ),
    );
  },

  listNotifications: async (
    userId: string,
    { isRead, limit, offset }: NotificationListQueryInput,
    scope: SchoolScope,
  ) => {
    const prisma = await getPrisma();

    return prisma.notification.findMany({
      orderBy: {
        createdAt: "desc",
      },
      skip: offset,
      take: limit,
      where: {
        isRead,
        schoolId: scope.schoolId,
        userId,
      },
    });
  },

  markNotificationRead: async (userId: string, notificationId: string) => {
    const prisma = await getPrisma();
    const notification = await prisma.notification.findFirst({
      where: {
        id: notificationId,
        userId,
      },
    });

    if (!notification) {
      throw new ApiError(404, "NOTIFICATION_NOT_FOUND", "Notification was not found.");
    }

    return prisma.notification.update({
      data: {
        isRead: true,
      },
      where: {
        id: notificationId,
      },
    });
  },
};
