import type { RequestHandler } from "express";

import { auditLogListQuerySchema } from "../../database/database.schemas.js";
import { asyncHandler } from "../../utils/async-handler.js";
import { sendData } from "../../utils/http-response.js";
import { getSchoolScopeFromRequest } from "../../utils/school-scope.js";
import { auditService } from "./audit.service.js";

export const listAuditLogsController: RequestHandler = asyncHandler(
  async (request, response) => {
    const query = auditLogListQuerySchema.parse(request.query);
    const auditLogs = await auditService.listAuditLogs(
      query,
      getSchoolScopeFromRequest(request),
    );

    sendData(response, request, auditLogs);
  },
);
