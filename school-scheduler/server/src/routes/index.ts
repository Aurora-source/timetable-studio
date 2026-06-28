import { Router } from "express";

import { analyticsRouter } from "../modules/analytics/analytics.routes.js";
import { auditRouter } from "../modules/audit/audit.routes.js";
import { authRouter } from "../modules/auth/auth.routes.js";
import { classesRouter } from "../modules/classes/classes.routes.js";
import { generatorRouter } from "../modules/generator/generator.routes.js";
import { notificationsRouter } from "../modules/notifications/notifications.routes.js";
import { reportsRouter } from "../modules/reports/reports.routes.js";
import { roomsRouter } from "../modules/rooms/rooms.routes.js";
import { scheduleRequestsRouter } from "../modules/schedule-requests/schedule-requests.routes.js";
import { schedulesRouter } from "../modules/schedules/schedules.routes.js";
import { schoolsRouter } from "../modules/schools/schools.routes.js";
import { settingsRouter } from "../modules/settings/settings.routes.js";
import { subjectsRouter } from "../modules/subjects/subjects.routes.js";
import { teachersRouter } from "../modules/teachers/teachers.routes.js";
import { timeSlotsRouter } from "../modules/timeslots/timeslots.routes.js";
import { usersRouter } from "../modules/users/users.routes.js";

export const apiRouter = Router();

apiRouter.use("/auth", authRouter);
apiRouter.use("/users", usersRouter);
apiRouter.use("/teachers", teachersRouter);
apiRouter.use("/classes", classesRouter);
apiRouter.use("/rooms", roomsRouter);
apiRouter.use("/subjects", subjectsRouter);
apiRouter.use("/schedules", schedulesRouter);
apiRouter.use("/schedule-requests", scheduleRequestsRouter);
apiRouter.use("/schools", schoolsRouter);
apiRouter.use("/settings", settingsRouter);
apiRouter.use("/timeslots", timeSlotsRouter);
apiRouter.use("/notifications", notificationsRouter);
apiRouter.use("/analytics", analyticsRouter);
apiRouter.use("/generator", generatorRouter);
apiRouter.use("/audit", auditRouter);
apiRouter.use("/reports", reportsRouter);
