import type { ApiSuccess } from "@school-scheduler/shared";
import type { Request, Response } from "express";

export const createMeta = (request: Request): ApiSuccess<unknown>["meta"] => ({
  requestId: request.requestId,
  timestamp: new Date().toISOString(),
});

export const sendData = <TData>(
  response: Response,
  request: Request,
  data: TData,
  statusCode = 200,
): void => {
  response.status(statusCode).json({
    data,
    meta: createMeta(request),
  } satisfies ApiSuccess<TData>);
};
