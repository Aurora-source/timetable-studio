import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  useMutation,
  useQuery,
  type UseMutationResult,
  type UseQueryResult,
} from "@tanstack/react-query";

import { useToast } from "@/components/ui/toast";
import { useAuth } from "@/features/auth/auth-context";
import { queryClient } from "@/lib/query-client";

import {
  acceptInvitationRequest,
  createSchoolRequest,
  listMySchoolsRequest,
} from "./school-api";
import { getInvitationAcceptErrorMessage } from "./invitation-utils";
import {
  getCreatedSchoolId,
  getSchoolCreateErrorMessage,
  mergeSchoolMembership,
} from "./school-creation";
import {
  getSchoolSettingsRequest,
  updateSchoolSettingsRequest,
  type SchoolSettings,
  type SchoolSettingsFormValues,
} from "./settings-api";
import { readActiveSchoolId, writeActiveSchoolId } from "./school-storage";
import {
  resolveActiveSchoolId,
  schoolMembershipsQueryKey,
  shouldLoadSchoolMemberships,
} from "./school-workspace";
import type {
  SchoolCreateResult,
  SchoolFormValues,
  SchoolMembership,
} from "./school-types";
import {
  resolveActiveWorkspaceRole,
  type ActiveWorkspaceRole,
} from "./workspace-role";

type SchoolContextValue = {
  activeMembership: SchoolMembership | null;
  activeSchoolId: string | null;
  activeWorkspaceRole: ActiveWorkspaceRole | null;
  acceptInvitation: UseMutationResult<unknown, Error, string>;
  createSchool: UseMutationResult<SchoolCreateResult, Error, SchoolFormValues>;
  memberships: SchoolMembership[];
  membershipsLoading: boolean;
  schoolSettings: UseQueryResult<SchoolSettings>;
  updateSchoolSettings: UseMutationResult<SchoolSettings, Error, SchoolSettingsFormValues>;
  setActiveSchoolId: (schoolId: string | null) => void;
};

const SchoolContext = createContext<SchoolContextValue | null>(null);

export const SchoolProvider = ({ children }: { children: ReactNode }) => {
  const auth = useAuth();
  const { showToast } = useToast();
  const [activeSchoolId, setActiveSchoolIdState] = useState<string | null>(() =>
    readActiveSchoolId(),
  );
  const schools = useQuery({
    enabled: shouldLoadSchoolMemberships(auth.status),
    queryFn: listMySchoolsRequest,
    queryKey: schoolMembershipsQueryKey(auth.user?.id),
  });
  const createSchool = useMutation({
    mutationFn: createSchoolRequest,
    onError: (error) => {
      showToast({
        description: getSchoolCreateErrorMessage(error),
        title: "Institution not created",
        variant: "warning",
      });
    },
    onSuccess: (result) => {
      const { membership } = result;
      const createdSchoolId = getCreatedSchoolId(result);

      queryClient.setQueryData<SchoolMembership[]>(
        schoolMembershipsQueryKey(auth.user?.id),
        (currentMemberships = []) =>
          mergeSchoolMembership(currentMemberships, membership),
      );
      writeActiveSchoolId(createdSchoolId);
      setActiveSchoolIdState(createdSchoolId);
      void queryClient.invalidateQueries({
        queryKey: schoolMembershipsQueryKey(auth.user?.id),
      });
      void queryClient.invalidateQueries({
        predicate: (query) => query.queryKey[0] !== "schools",
      });
      showToast({
        description: "Next, add classes, rooms, subjects, and time slots.",
        title: "Institution created successfully.",
        variant: "success",
      });
    },
  });
  const schoolSettings = useQuery({
    enabled: Boolean(activeSchoolId),
    queryFn: getSchoolSettingsRequest,
    queryKey: ["school-settings", activeSchoolId],
  });
  const updateSchoolSettings = useMutation({
    mutationFn: updateSchoolSettingsRequest,
    onError: () => {
      showToast({
        description: "Check the school settings and try again.",
        title: "Settings not saved",
        variant: "warning",
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["school-settings"] });
      showToast({ title: "Institution settings saved", variant: "success" });
    },
  });
  const acceptInvitation = useMutation({
    mutationFn: acceptInvitationRequest,
    onError: (error) => {
      showToast({
        description: getInvitationAcceptErrorMessage(error),
        title: "Invitation not accepted",
        variant: "warning",
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["schools"] });
      queryClient.invalidateQueries({ queryKey: ["pending-invitations"] });
      showToast({ title: "Invitation accepted", variant: "success" });
    },
  });

  const setActiveSchoolId = useCallback((schoolId: string | null) => {
    writeActiveSchoolId(schoolId);
    setActiveSchoolIdState(schoolId);
    queryClient.invalidateQueries();
  }, []);

  const memberships = useMemo(() => schools.data ?? [], [schools.data]);
  const activeMembership =
    memberships.find((membership) => membership.schoolId === activeSchoolId) ?? null;
  const isResolvingInvalidSchool =
    Boolean(activeSchoolId) && schools.isSuccess && !activeMembership;
  const activeWorkspaceRole = resolveActiveWorkspaceRole({
    activeSchoolId,
    membershipRole: activeMembership?.role,
  });

  useEffect(() => {
    if (schools.isSuccess) {
      const resolvedSchoolId = resolveActiveSchoolId(
        activeSchoolId,
        memberships,
      );

      if (resolvedSchoolId !== activeSchoolId) {
        setActiveSchoolId(resolvedSchoolId);
      }
    }
  }, [activeSchoolId, memberships, schools.isSuccess, setActiveSchoolId]);

  const value = useMemo<SchoolContextValue>(
    () => ({
      activeMembership,
      activeSchoolId,
      activeWorkspaceRole,
      acceptInvitation,
      createSchool,
      memberships,
      membershipsLoading: schools.isLoading || isResolvingInvalidSchool,
      schoolSettings,
      setActiveSchoolId,
      updateSchoolSettings,
    }),
    [
      acceptInvitation,
      activeMembership,
      activeSchoolId,
      activeWorkspaceRole,
      createSchool,
      memberships,
      isResolvingInvalidSchool,
      schools.isLoading,
      schoolSettings,
      setActiveSchoolId,
      updateSchoolSettings,
    ],
  );

  return <SchoolContext.Provider value={value}>{children}</SchoolContext.Provider>;
};

export const useSchool = (): SchoolContextValue => {
  const context = useContext(SchoolContext);

  if (!context) {
    throw new Error("useSchool must be used within SchoolProvider.");
  }

  return context;
};
