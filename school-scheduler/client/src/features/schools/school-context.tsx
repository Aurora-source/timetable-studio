import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { useMutation, useQuery } from "@tanstack/react-query";

import { queryClient } from "@/lib/query-client";

import { createSchoolRequest, listMySchoolsRequest } from "./school-api";
import { readActiveSchoolId, writeActiveSchoolId } from "./school-storage";
import type { SchoolFormValues, SchoolMembership } from "./school-types";

type SchoolContextValue = {
  activeMembership: SchoolMembership | null;
  activeSchoolId: string | null;
  createSchool: ReturnType<typeof useMutation<unknown, Error, SchoolFormValues>>;
  memberships: SchoolMembership[];
  setActiveSchoolId: (schoolId: string | null) => void;
};

const SchoolContext = createContext<SchoolContextValue | null>(null);

export const SchoolProvider = ({ children }: { children: ReactNode }) => {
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
      createSchool,
      memberships,
      setActiveSchoolId,
    }),
    [activeMembership, activeSchoolId, createSchool, memberships, setActiveSchoolId],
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
