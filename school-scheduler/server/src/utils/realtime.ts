import { getSocketServer } from "../config/socket.js";

export type RealtimeEvent =
  | "schedule.updated"
  | "request.created"
  | "request.updated"
  | "notification.created";

export const emitRealtimeEvent = <TPayload>(
  event: RealtimeEvent,
  payload: TPayload,
): void => {
  try {
    getSocketServer().emit(event, payload);
  } catch {
    // Tests and one-off scripts may use services before Socket.IO is attached.
  }
};
