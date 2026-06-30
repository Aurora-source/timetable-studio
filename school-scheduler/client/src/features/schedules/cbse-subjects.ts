import type { SubjectFormValues, SubjectOption } from "./schedule-types";

export const cbseSubjectDefaults: SubjectFormValues[] = [
  { color: null, name: "English Language and Literature", shortCode: "184" },
  { color: null, name: "Hindi Course A", shortCode: "002" },
  { color: null, name: "Hindi Course B", shortCode: "085" },
  { color: null, name: "Mathematics Standard", shortCode: "041" },
  { color: null, name: "Mathematics Basic", shortCode: "241" },
  { color: null, name: "Science", shortCode: "086" },
  { color: null, name: "Social Science", shortCode: "087" },
  { color: null, name: "Sanskrit", shortCode: "122" },
  { color: null, name: "Computer Applications", shortCode: "165" },
  { color: null, name: "Information Technology", shortCode: "402" },
  { color: null, name: "Artificial Intelligence", shortCode: "417" },
  { color: null, name: "Physical Education", shortCode: "048" },
];

const normalize = (value: string): string => value.trim().toLowerCase();

export const getMissingCbseSubjects = (
  existingSubjects: SubjectOption[],
): SubjectFormValues[] => {
  const names = new Set(
    existingSubjects.map((subject) => normalize(subject.name)),
  );
  const codes = new Set(
    existingSubjects.map((subject) => normalize(subject.shortCode)),
  );

  return cbseSubjectDefaults.filter(
    (subject) =>
      !names.has(normalize(subject.name)) &&
      !codes.has(normalize(subject.shortCode)),
  );
};
