const activeSchoolStorageKey = "school-scheduler.active-school-id";

export const readActiveSchoolId = (): string | null => {
  const storedValue = window.localStorage.getItem(activeSchoolStorageKey);

  return storedValue && storedValue !== "personal" ? storedValue : null;
};

export const writeActiveSchoolId = (schoolId: string | null): void => {
  window.localStorage.setItem(activeSchoolStorageKey, schoolId ?? "personal");
};
