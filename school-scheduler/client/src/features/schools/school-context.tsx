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

import { queryClient } from "@/lib/query-client";
import { useToast } from "@/components/ui/toast";

import {
  acceptInvitationRequest,
  createSchoolRequest,
  listMySchoolsRequest,
} from "./school-api";
import {
  getSchoolSettingsRequest,
  updateSchoolSettingsRequest,
  type SchoolSettings,
  type SchoolSettingsFormValues,
} from "./settings-api";
import { readActiveSchoolId, writeActiveSchoolId } from "./school-storage";
import type { SchoolFormValues, SchoolMembership } from "./school-types";

type SchoolContextValue = {
  activeMembership: SchoolMembership | null;
  activeSchoolId: string | null;
  acceptInvitation: UseMutationResult<unknown, Error, string>;
  createSchool: UseMutationResult<SchoolMembership["school"], Error, SchoolFormValues>;
  memberships: SchoolMembership[];
  schoolSettings: UseQueryResult<SchoolSettings>;
  updateSchoolSettings: UseMutationResult<SchoolSettings, Error, SchoolSettingsFormValues>;
  setActiveSchoolId: (schoolId: string | null) => void;
};

const SchoolContext = createContext<SchoolContextValue | null>(null);

export const SchoolProvider = ({ children }: { children: ReactNode }) => {
  const { showToast } = useToast();
  const [activeSchoolId, setActiveSchoolIdState] = useState<string | null>(() =>
    readActiveSchoolId(),
  );
  const schools = useQuery({
    queryFn: listMySchoolsRequest,
    queryKey: ["schools", "mine"],
  });
  const createSchool = useMutation({
    mutationFn: createSchoolRequest,
    onSuccess: (school) => {
      queryClient.invalidateQueries({ queryKey: ["schools"] });
      setActiveSchoolId(school.id);
      showToast({ title: "School created", variant: "success" });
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
      showToast({ title: "School settings saved", variant: "success" });
    },
  });
  const acceptInvitation = useMutation({
    mutationFn: acceptInvitationRequest,
    onError: () => {
      showToast({
        description: "The invitation link may be expired or already used.",
        title: "Invitation not accepted",
        variant: "warning",
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["schools"] });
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

  useEffect(() => {
    if (activeSchoolId && schools.data && !activeMembership) {
      setActiveSchoolId(null);
    }
  }, [activeMembership, activeSchoolId, schools.data, setActiveSchoolId]);

  const value = useMemo<SchoolContextValue>(
    () => ({
      activeMembership,
      activeSchoolId,
      acceptInvitation,
      createSchool,
      memberships,
      schoolSettings,
      setActiveSchoolId,
      updateSchoolSettings,
    }),
    [
      acceptInvitation,
      activeMembership,
      activeSchoolId,
      createSchool,
      memberships,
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
