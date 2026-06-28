import { Router } from "express";

import { sendData } from "./http-response.js";

type ModuleStatus = {
  module: string;
  status: "scaffolded";
  message: string;
};

export const createModuleRouter = (moduleName: string): Router => {
  const router = Router();

  router.get("/", (request, response) => {
    const payload: ModuleStatus = {
      module: moduleName,
      status: "scaffolded",
      message: `${moduleName} module routes are ready for future business logic.`,
    };

    sendData(response, request, payload);
  });

  return router;
};
