import type { RequestHandler } from "express";

import { schoolSettingsUpdateSchema } from "../../database/database.schemas.js";
import { asyncHandler } from "../../utils/async-handler.js";
import { sendData } from "../../utils/http-response.js";
import { getSchoolScopeFromRequest } from "../../utils/school-scope.js";
import { settingsService } from "./settings.service.js";

export const getSchoolSettingsController: RequestHandler = asyncHandler(
  async (request, response) => {
    const settings = await settingsService.getSchoolSettings(getSchoolScopeFromRequest(request));

    sendData(response, request, settings);
  },
);

export const updateSchoolSettingsController: RequestHandler = asyncHandler(
  async (request, response) => {
    const input = schoolSettingsUpdateSchema.parse(request.body);
    const settings = await settingsService.upsertSchoolSettings({
      actorId: request.auth?.userId ?? "",
      input,
      scope: getSchoolScopeFromRequest(request),
    });

    sendData(response, request, settings);
  },
);
