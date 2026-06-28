import { apiRequest } from "@/lib/api";

import type {
  ClassOption,
  AuditLogEntry,
  NotificationEntry,
  RoomOption,
  ScheduleConflict,
  ScheduleEntry,
  ScheduleFilters,
  ScheduleFormValues,
  ScheduleRequestEntry,
  ScheduleRequestFilters,
  SubjectOption,
  TeacherOption,
  TimeSlotOption,
} from "./schedule-types";

const createQueryString = (filters: ScheduleFilters): string => {
  const params = new URLSearchParams();

  Object.entries(filters).forEach(([key, value]) => {
    if (value) {
      params.set(key, value);
    }
  });

  params.set("limit", "500");

  return params.toString();
};

export const listSchedulesRequest = (filters: ScheduleFilters): Promise<ScheduleEntry[]> => {
  const queryString = createQueryString(filters);

  return apiRequest<ScheduleEntry[]>(`/api/schedules?${queryString}`, {
    auth: false,
  });
};

export const getScheduleRequest = (scheduleId: string): Promise<ScheduleEntry> =>
  apiRequest<ScheduleEntry>(`/api/schedules/${scheduleId}`, {
    auth: false,
  });

export const createScheduleRequest = (
  values: ScheduleFormValues,
): Promise<ScheduleEntry> =>
  apiRequest<ScheduleEntry>("/api/schedules", {
    body: JSON.stringify({
      ...values,
      notes: values.notes.trim() ? values.notes.trim() : null,
      reason: undefined,
    }),
    method: "POST",
  });

export const updateScheduleRequest = ({
  scheduleId,
  values,
}: {
  scheduleId: string;
  values: ScheduleFormValues;
}): Promise<ScheduleEntry> =>
  apiRequest<ScheduleEntry>(`/api/schedules/${scheduleId}`, {
    body: JSON.stringify({
      ...values,
      notes: values.notes.trim() ? values.notes.trim() : null,
      reason: undefined,
    }),
    method: "PUT",
  });

export const deleteScheduleRequest = (scheduleId: string): Promise<{ success: true }> =>
  apiRequest<{ success: true }>(`/api/schedules/${scheduleId}`, {
    method: "DELETE",
  });

export const listTeachersRequest = (): Promise<TeacherOption[]> =>
  apiRequest<TeacherOption[]>("/api/teachers?limit=500", {
    auth: false,
  });

export const listClassesRequest = (): Promise<ClassOption[]> =>
  apiRequest<ClassOption[]>("/api/classes?limit=500", {
    auth: false,
  });

export const listRoomsRequest = (): Promise<RoomOption[]> =>
  apiRequest<RoomOption[]>("/api/rooms?limit=500", {
    auth: false,
  });

export const listSubjectsRequest = (): Promise<SubjectOption[]> =>
  apiRequest<SubjectOption[]>("/api/subjects?limit=500", {
    auth: false,
  });

export const listTimeSlotsRequest = (): Promise<TimeSlotOption[]> =>
  apiRequest<TimeSlotOption[]>("/api/timeslots?limit=100", {
    auth: false,
  });

const createScheduleRequestQueryString = (filters: ScheduleRequestFilters): string => {
  const params = new URLSearchParams();

  Object.entries(filters).forEach(([key, value]) => {
    if (value) {
      params.set(key, value);
    }
  });

  params.set("limit", "500");

  return params.toString();
};

export const listScheduleRequestsRequest = (
  filters: ScheduleRequestFilters = {},
): Promise<ScheduleRequestEntry[]> =>
  apiRequest<ScheduleRequestEntry[]>(
    `/api/schedule-requests?${createScheduleRequestQueryString(filters)}`,
  );

export const getScheduleRequestRequest = (
  requestId: string,
): Promise<ScheduleRequestEntry> =>
  apiRequest<ScheduleRequestEntry>(`/api/schedule-requests/${requestId}`);

export const createScheduleChangeRequest = ({
  scheduleId,
  values,
}: {
  scheduleId?: string | null;
  values: ScheduleFormValues;
}): Promise<ScheduleRequestEntry> =>
  apiRequest<ScheduleRequestEntry>("/api/schedule-requests", {
    body: JSON.stringify({
      proposedClassId: values.classId,
      proposedDayOfWeek: values.dayOfWeek,
      proposedNotes: values.notes.trim() ? values.notes.trim() : null,
      proposedRoomId: values.roomId,
      proposedSubjectId: values.subjectId,
      proposedTeacherId: values.teacherId,
      proposedTimeSlotId: values.timeSlotId,
      reason: values.reason.trim() || "Schedule change requested.",
      scheduleId: scheduleId ?? null,
    }),
    method: "POST",
  });

export const updateScheduleChangeRequest = ({
  requestId,
  values,
}: {
  requestId: string;
  values: ScheduleFormValues;
}): Promise<ScheduleRequestEntry> =>
  apiRequest<ScheduleRequestEntry>(`/api/schedule-requests/${requestId}`, {
    body: JSON.stringify({
      proposedClassId: values.classId,
      proposedDayOfWeek: values.dayOfWeek,
      proposedNotes: values.notes.trim() ? values.notes.trim() : null,
      proposedRoomId: values.roomId,
      proposedSubjectId: values.subjectId,
      proposedTeacherId: values.teacherId,
      proposedTimeSlotId: values.timeSlotId,
      reason: values.reason.trim() || "Schedule change updated.",
    }),
    method: "PUT",
  });

export const approveScheduleRequestRequest = ({
  comments,
  overrideConflicts,
  requestId,
}: {
  comments?: string;
  overrideConflicts: boolean;
  requestId: string;
}): Promise<{ request: ScheduleRequestEntry; schedule: ScheduleEntry }> =>
  apiRequest<{ request: ScheduleRequestEntry; schedule: ScheduleEntry }>(
    `/api/schedule-requests/${requestId}/approve`,
    {
      body: JSON.stringify({
        comments: comments?.trim() || null,
        overrideConflicts,
      }),
      method: "POST",
    },
  );

export const rejectScheduleRequestRequest = ({
  comments,
  requestId,
}: {
  comments?: string;
  requestId: string;
}): Promise<ScheduleRequestEntry> =>
  apiRequest<ScheduleRequestEntry>(`/api/schedule-requests/${requestId}/reject`, {
    body: JSON.stringify({
      comments: comments?.trim() || null,
    }),
    method: "POST",
  });

export const cancelScheduleRequestRequest = (
  requestId: string,
): Promise<ScheduleRequestEntry> =>
  apiRequest<ScheduleRequestEntry>(`/api/schedule-requests/${requestId}/cancel`, {
    method: "POST",
  });

export const checkScheduleConflictsRequest = ({
  scheduleId,
  values,
}: {
  scheduleId?: string | null;
  values: ScheduleFormValues;
}): Promise<{ conflicts: ScheduleConflict[]; hasConflicts: boolean }> =>
  apiRequest<{ conflicts: ScheduleConflict[]; hasConflicts: boolean }>(
    "/api/schedule-requests/conflicts/check",
    {
      body: JSON.stringify({
        classId: values.classId,
        dayOfWeek: values.dayOfWeek,
        roomId: values.roomId,
        scheduleId: scheduleId ?? null,
        subjectId: values.subjectId,
        teacherId: values.teacherId,
        timeSlotId: values.timeSlotId,
      }),
      method: "POST",
    },
  );

export const listNotificationsRequest = (): Promise<NotificationEntry[]> =>
  apiRequest<NotificationEntry[]>("/api/notifications?limit=100");

export const markNotificationReadRequest = (
  notificationId: string,
): Promise<NotificationEntry> =>
  apiRequest<NotificationEntry>(`/api/notifications/${notificationId}/read`, {
    method: "PUT",
  });

export const listAuditLogsRequest = (): Promise<AuditLogEntry[]> =>
  apiRequest<AuditLogEntry[]>("/api/audit?limit=100");
