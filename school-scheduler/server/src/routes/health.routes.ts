import { Router } from "express";

import { env } from "../config/env.js";
import { sendData } from "../utils/http-response.js";

export const healthRouter = Router();

healthRouter.get("/", (request, response) => {
  sendData(response, request, {
    status: "ok",
    environment: env.NODE_ENV,
    uptime: process.uptime(),
  });
});
