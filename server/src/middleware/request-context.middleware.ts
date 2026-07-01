import type { RequestHandler } from "express";

import { createId } from "../utils/id.js";

export const requestContextMiddleware: RequestHandler = (request, response, next) => {
  const requestId = request.header("x-request-id") ?? createId();

  request.requestId = requestId;
  response.setHeader("x-request-id", requestId);

  next();
};
