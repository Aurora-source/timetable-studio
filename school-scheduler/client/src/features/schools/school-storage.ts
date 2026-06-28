const activeSchoolStorageKey = "school-scheduler.active-school-id";
const uuidPattern =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export const readActiveSchoolId = (): string | null => {
  const storedValue = window.localStorage.getItem(activeSchoolStorageKey);

  return storedValue && uuidPattern.test(storedValue) ? storedValue : null;
};

export const writeActiveSchoolId = (schoolId: string | null): void => {
  if (!schoolId) {
    window.localStorage.removeItem(activeSchoolStorageKey);
    return;
  }

  window.localStorage.setItem(activeSchoolStorageKey, schoolId);
};
