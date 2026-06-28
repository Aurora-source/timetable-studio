import { Router } from "express";

import { requireAuth } from "../../middleware/auth.middleware.js";
import {
  createRoomController,
  deleteRoomController,
  listRoomsController,
  updateRoomController,
} from "./rooms.controller.js";

export const roomsRouter = Router();

roomsRouter.get("/", listRoomsController);
roomsRouter.post("/", requireAuth, createRoomController);
roomsRouter.put("/:roomId", requireAuth, updateRoomController);
roomsRouter.delete("/:roomId", requireAuth, deleteRoomController);
