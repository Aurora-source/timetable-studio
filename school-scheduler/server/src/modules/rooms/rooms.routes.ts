import { Router } from "express";

import { listRoomsController } from "./rooms.controller.js";

export const roomsRouter = Router();

roomsRouter.get("/", listRoomsController);
