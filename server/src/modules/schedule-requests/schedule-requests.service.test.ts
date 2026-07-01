import { describe, expect, it, vi, beforeEach } from "vitest";

import { getPrisma } from "../../config/prisma.js";
import type { ApiError } from "../../utils/api-error.js";
import { emitRealtimeEvent } from "../../utils/realtime.js";
import { auditService } from "../audit/audit.service.js";
import { notificationsService } from "../notifications/notifications.service.js";
import { conflictsService } from "../schedules/conflicts.service.js";
import { scheduleRequestsService } from "./schedule-requests.service.js";

vi.mock("../../config/prisma.js", () => ({
  getPrisma: vi.fn(),
}));

vi.mock("../../utils/realtime.js", () => ({
  emitRealtimeEvent: vi.fn(),
}));

vi.mock("../audit/audit.service.js", () => ({
  auditService: {
    createAuditLog: vi.fn(),
  },
}));

vi.mock("../notifications/notifications.service.js", () => ({
  notificationsService: {
    createAdminNotifications: vi.fn(),
    createNotification: vi.fn(),
  },
}));

vi.mock("../schedules/conflicts.service.js", () => ({
  conflictsService: {
    checkScheduleConflicts: vi.fn(),
  },
}));

const mockedGetPrisma = vi.mocked(getPrisma);
const mockedEmitRealtimeEvent = vi.mocked(emitRealtimeEvent);
const mockedCreateAuditLog = vi.mocked(auditService.createAuditLog);
const mockedCreateNotification = vi.mocked(notificationsService.createNotification);
const mockedCheckScheduleConflicts = vi.mocked(conflictsService.checkScheduleConflicts);

const now = new Date("2026-01-05T08:00:00.000Z");

const createRequestRecord = () => ({
  comments: null,
  createdAt: now,
  id: "11111111-1111-4111-8111-111111111111",
  proposedClass: null,
  proposedClassId: "33333333-3333-4333-8333-333333333333",
  proposedDayOfWeek: "Monday",
  proposedNotes: "Updated note",
  proposedRoom: null,
  proposedRoomId: "44444444-4444-4444-8444-444444444444",
  proposedSubject: null,
  proposedSubjectId: "55555555-5555-4555-8555-555555555555",
  proposedTeacher: null,
  proposedTeacherId: "22222222-2222-4222-8222-222222222222",
  proposedTimeSlot: null,
  proposedTimeSlotId: "66666666-6666-4666-8666-666666666666",
  reason: "Move class to a better room.",
  requestStatus: "Pending",
  reviewedAt: null,
  reviewedBy: null,
  reviewedById: null,
  schedule: {
    class: { id: "33333333-3333-4333-8333-333333333333", name: "10-A" },
    classId: "33333333-3333-4333-8333-333333333333",
    dayOfWeek: "Monday",
    id: "77777777-7777-4777-8777-777777777777",
    notes: null,
    room: { id: "44444444-4444-4444-8444-444444444444", roomNumber: "101" },
    roomId: "44444444-4444-4444-8444-444444444444",
    schoolId: null,
    subject: { id: "55555555-5555-4555-8555-555555555555", name: "Math" },
    subjectId: "55555555-5555-4555-8555-555555555555",
    teacher: {
      fullName: "Ada Lovelace",
      id: "22222222-2222-4222-8222-222222222222",
      userId: "88888888-8888-4888-8888-888888888888",
    },
    teacherId: "22222222-2222-4222-8222-222222222222",
    timeSlot: {
      id: "66666666-6666-4666-8666-666666666666",
      periodNumber: 1,
    },
    timeSlotId: "66666666-6666-4666-8666-666666666666",
  },
  scheduleId: "77777777-7777-4777-8777-777777777777",
  schoolId: null,
  teacher: {
    fullName: "Ada Lovelace",
    id: "22222222-2222-4222-8222-222222222222",
    userId: "88888888-8888-4888-8888-888888888888",
  },
  teacherId: "22222222-2222-4222-8222-222222222222",
});

const setupApprovalTest = () => {
  const request = createRequestRecord();
  const approvedRequest = {
    ...request,
    comments: "Approved.",
    requestStatus: "Approved",
    reviewedAt: now,
    reviewedById: "99999999-9999-4999-8999-999999999999",
  };
  const updatedSchedule = {
    ...request.schedule,
    notes: request.proposedNotes,
  };
  const prisma = {
    schedule: {
      update: vi.fn().mockResolvedValue(updatedSchedule),
    },
    scheduleRequest: {
      findUnique: vi.fn().mockResolvedValue(request),
      update: vi.fn().mockResolvedValue(approvedRequest),
    },
    teacher: {
      findUnique: vi.fn(),
    },
  };

  mockedGetPrisma.mockResolvedValue(
    prisma as unknown as Awaited<ReturnType<typeof getPrisma>>,
  );
  mockedCheckScheduleConflicts.mockResolvedValue([]);

  return {
    approvedRequest,
    prisma,
    request,
    updatedSchedule,
  };
};

describe("scheduleRequestsService", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("approves requests, updates schedules, sends notifications, audits, and emits realtime events", async () => {
    const { prisma, updatedSchedule } = setupApprovalTest();

    const result = await scheduleRequestsService.approveScheduleRequest({
      actor: {
        role: "Admin",
        userId: "99999999-9999-4999-8999-999999999999",
      },
        input: {
          comments: "Approved.",
          overrideConflicts: false,
        },
        requestId: "11111111-1111-4111-8111-111111111111",
        scope: { ownerId: "88888888-8888-4888-8888-888888888888", schoolId: null },
      });

    expect(prisma.schedule.update).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          notes: "Updated note",
        }),
      }),
    );
    expect(mockedCreateNotification).toHaveBeenCalledWith(
      expect.objectContaining({
        title: "Schedule approved",
        userId: "88888888-8888-4888-8888-888888888888",
      }),
    );
    expect(mockedCreateAuditLog).toHaveBeenCalledWith(
      expect.objectContaining({
        action: "Approve",
        entity: "ScheduleRequest",
      }),
    );
    expect(mockedEmitRealtimeEvent).toHaveBeenCalledWith(
      "schedule.updated",
      updatedSchedule,
    );
    expect(mockedEmitRealtimeEvent).toHaveBeenCalledWith(
      "request.updated",
      result.request,
    );
  });

  it("blocks teachers from approving requests", async () => {
    setupApprovalTest();

    await expect(
      scheduleRequestsService.approveScheduleRequest({
        actor: {
          role: "Teacher",
          userId: "88888888-8888-4888-8888-888888888888",
        },
        input: {
          overrideConflicts: false,
        },
        requestId: "11111111-1111-4111-8111-111111111111",
        scope: { ownerId: "88888888-8888-4888-8888-888888888888", schoolId: null },
      }),
    ).rejects.toMatchObject({
      code: "SCHEDULE_REQUEST_FORBIDDEN",
      statusCode: 403,
    } satisfies Partial<ApiError>);
  });
});
