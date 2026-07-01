import type { AuditAction, Prisma } from "@prisma/client";

import { getPrisma } from "../../config/prisma.js";
import type { AuditLogListQueryInput } from "../../database/database.schemas.js";
import type { SchoolScope } from "../../utils/school-scope.js";

export const auditService = {
  createAuditLog: async ({
    action,
    actorId,
    entity,
    entityId,
    ipAddress,
    newData,
    previousData,
    reason,
    schoolId,
  }: {
    action: AuditAction;
    actorId: string;
    entity: string;
    entityId: string;
    ipAddress?: string;
    newData?: Prisma.InputJsonValue;
    previousData?: Prisma.InputJsonValue;
    reason?: string | null;
    schoolId?: string | null;
  }) => {
    const prisma = await getPrisma();

    return prisma.auditLog.create({
      data: {
        action,
        actorId,
        entity,
        entityId,
        schoolId,
        newData: {
          data: newData ?? null,
          ipAddress: ipAddress ?? null,
          reason: reason ?? null,
        },
        previousData: previousData ?? undefined,
      },
    });
  },

  listAuditLogs: async (
    { entity, entityId, limit, offset }: AuditLogListQueryInput,
    scope: SchoolScope,
  ) => {
    const prisma = await getPrisma();

    return prisma.auditLog.findMany({
      include: {
        actor: {
          select: {
            email: true,
            id: true,
            role: true,
          },
        },
      },
      orderBy: {
        timestamp: "desc",
      },
      skip: offset,
      take: limit,
      where: {
        entity,
        entityId,
        schoolId: scope.schoolId,
      },
    });
  },
};
