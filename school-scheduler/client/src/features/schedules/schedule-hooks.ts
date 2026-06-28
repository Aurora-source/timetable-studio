import { useMutation, useQuery } from "@tanstack/react-query";

import { useToast } from "@/components/ui/toast";
import { ApiClientError } from "@/lib/api";
import { queryClient } from "@/lib/query-client";

import {
  approveScheduleRequestRequest,
  cancelScheduleRequestRequest,
  checkScheduleConflictsRequest,
  createScheduleRequest,
  createScheduleChangeRequest,
  deleteScheduleRequest,
  getScheduleRequest,
  getScheduleRequestRequest,
  listAuditLogsRequest,
  listClassesRequest,
  listNotificationsRequest,
  listRoomsRequest,
  listScheduleRequestsRequest,
  listSchedulesRequest,
  listSubjectsRequest,
  listTeachersRequest,
  listTimeSlotsRequest,
  markNotificationReadRequest,
  rejectScheduleRequestRequest,
  updateScheduleRequest,
  updateScheduleChangeRequest,
} from "./schedule-api";
import type {
  ScheduleFilters,
  ScheduleFormValues,
  ScheduleRequestFilters,
} from "./schedule-types";

const schedulesQueryKey = (filters: ScheduleFilters) => ["schedules", filters] as const;

const getScheduleErrorDescription = (error: unknown): string => {
  if (error instanceof ApiClientError && error.status === 403) {
    return "You do not have permission to edit this schedule.";
  }

  if (error instanceof ApiClientError && error.code === "NETWORK_ERROR") {
    return "Check your connection and try again.";
  }

  return "The schedule could not be saved.";
};

export const useSchedules = (filters: ScheduleFilters, enabled = true) =>
  useQuery({
    enabled,
    queryFn: () => listSchedulesRequest(filters),
    queryKey: schedulesQueryKey(filters),
  });

export const useSchedule = (scheduleId: string | null) =>
  useQuery({
    enabled: Boolean(scheduleId),
    queryFn: () => getScheduleRequest(scheduleId ?? ""),
    queryKey: ["schedule", scheduleId],
  });

export const useScheduleRequests = (filters: ScheduleRequestFilters = {}) =>
  useQuery({
    queryFn: () => listScheduleRequestsRequest(filters),
    queryKey: ["schedule-requests", filters],
  });

export const useScheduleRequest = (requestId: string | null) =>
  useQuery({
    enabled: Boolean(requestId),
    queryFn: () => getScheduleRequestRequest(requestId ?? ""),
    queryKey: ["schedule-request", requestId],
  });

export const useNotifications = () =>
  useQuery({
    queryFn: listNotificationsRequest,
    queryKey: ["notifications"],
  });

export const useAuditLogs = () =>
  useQuery({
    queryFn: listAuditLogsRequest,
    queryKey: ["audit-logs"],
  });

export const useScheduleResources = () => {
  const teachers = useQuery({
    queryFn: listTeachersRequest,
    queryKey: ["schedule-resources", "teachers"],
    staleTime: 5 * 60_000,
  });
  const classes = useQuery({
    queryFn: listClassesRequest,
    queryKey: ["schedule-resources", "classes"],
    staleTime: 5 * 60_000,
  });
  const rooms = useQuery({
    queryFn: listRoomsRequest,
    queryKey: ["schedule-resources", "rooms"],
    staleTime: 5 * 60_000,
  });
  const subjects = useQuery({
    queryFn: listSubjectsRequest,
    queryKey: ["schedule-resources", "subjects"],
    staleTime: 5 * 60_000,
  });
  const timeSlots = useQuery({
    queryFn: listTimeSlotsRequest,
    queryKey: ["schedule-resources", "timeslots"],
    staleTime: 5 * 60_000,
  });

  return {
    classes,
    isError:
      teachers.isError ||
      classes.isError ||
      rooms.isError ||
      subjects.isError ||
      timeSlots.isError,
    isLoading:
      teachers.isLoading ||
      classes.isLoading ||
      rooms.isLoading ||
      subjects.isLoading ||
      timeSlots.isLoading,
    rooms,
    subjects,
    teachers,
    timeSlots,
  };
};

export const useCreateSchedule = () => {
  const { showToast } = useToast();

  return useMutation({
    mutationFn: (values: ScheduleFormValues) => createScheduleRequest(values),
    onError: (error) => {
      showToast({
        description: getScheduleErrorDescription(error),
        title: "Schedule not created",
        variant: "warning",
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["schedules"] });
      showToast({
        title: "Schedule created",
        variant: "success",
      });
    },
  });
};

export const useCreateScheduleRequest = () => {
  const { showToast } = useToast();

  return useMutation({
    mutationFn: createScheduleChangeRequest,
    onError: (error) => {
      showToast({
        description: getScheduleErrorDescription(error),
        title: "Request not submitted",
        variant: "warning",
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["schedule-requests"] });
      showToast({
        title: "Request submitted",
        variant: "success",
      });
    },
  });
};

export const useUpdateScheduleRequest = () => {
  const { showToast } = useToast();

  return useMutation({
    mutationFn: updateScheduleChangeRequest,
    onError: (error) => {
      showToast({
        description: getScheduleErrorDescription(error),
        title: "Request not updated",
        variant: "warning",
      });
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["schedule-requests"] });
      queryClient.invalidateQueries({ queryKey: ["schedule-request", variables.requestId] });
      showToast({
        title: "Request updated",
        variant: "success",
      });
    },
  });
};

export const useApproveRequest = () => {
  const { showToast } = useToast();

  return useMutation({
    mutationFn: approveScheduleRequestRequest,
    onError: (error) => {
      showToast({
        description: getScheduleErrorDescription(error),
        title: "Request not approved",
        variant: "warning",
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["schedule-requests"] });
      queryClient.invalidateQueries({ queryKey: ["schedules"] });
      showToast({
        title: "Request approved",
        variant: "success",
      });
    },
  });
};

export const useRejectRequest = () => {
  const { showToast } = useToast();

  return useMutation({
    mutationFn: rejectScheduleRequestRequest,
    onError: (error) => {
      showToast({
        description: getScheduleErrorDescription(error),
        title: "Request not rejected",
        variant: "warning",
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["schedule-requests"] });
      showToast({
        title: "Request rejected",
        variant: "success",
      });
    },
  });
};

export const useCancelRequest = () => {
  const { showToast } = useToast();

  return useMutation({
    mutationFn: cancelScheduleRequestRequest,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["schedule-requests"] });
      showToast({
        title: "Request cancelled",
        variant: "success",
      });
    },
  });
};

export const useConflicts = () =>
  useMutation({
    mutationFn: checkScheduleConflictsRequest,
  });

export const useMarkNotificationRead = () =>
  useMutation({
    mutationFn: markNotificationReadRequest,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["notifications"] });
    },
  });

export const useUpdateSchedule = () => {
  const { showToast } = useToast();

  return useMutation({
    mutationFn: ({
      scheduleId,
      values,
    }: {
      scheduleId: string;
      values: ScheduleFormValues;
    }) => updateScheduleRequest({ scheduleId, values }),
    onError: (error) => {
      showToast({
        description: getScheduleErrorDescription(error),
        title: "Schedule not updated",
        variant: "warning",
      });
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["schedules"] });
      queryClient.invalidateQueries({ queryKey: ["schedule", variables.scheduleId] });
      showToast({
        title: "Schedule updated",
        variant: "success",
      });
    },
  });
};

export const useDeleteSchedule = () => {
  const { showToast } = useToast();

  return useMutation({
    mutationFn: deleteScheduleRequest,
    onError: (error) => {
      showToast({
        description: getScheduleErrorDescription(error),
        title: "Schedule not deleted",
        variant: "warning",
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["schedules"] });
      showToast({
        title: "Schedule deleted",
        variant: "success",
      });
    },
  });
};
