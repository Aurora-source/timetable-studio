import type {
  ClassOption,
  RoomOption,
  ScheduleEntry,
  ScheduleFormValues,
  SubjectOption,
  TeacherOption,
  TimeSlotOption,
} from "./schedule-types";
import { formatClassLabel, formatTimeSlot, weekdays } from "./schedule-utils";

type ScheduleImportResources = {
  classes: ClassOption[];
  rooms: RoomOption[];
  subjects: SubjectOption[];
  teachers: TeacherOption[];
  timeSlots: TimeSlotOption[];
};

type ScheduleImportResult = {
  errors: string[];
  values: ScheduleFormValues[];
};

const csvHeaders = ["Day", "Period", "Start", "End", "Teacher", "Subject", "Class", "Room", "Notes"];

const escapeCsvCell = (value: string): string => {
  if (!/[",\n\r]/.test(value)) {
    return value;
  }

  return `"${value.replaceAll('"', '""')}"`;
};

const parseCsvRows = (text: string): string[][] => {
  const rows: string[][] = [];
  let currentCell = "";
  let currentRow: string[] = [];
  let isQuoted = false;

  for (let index = 0; index < text.length; index += 1) {
    const character = text[index];
    const nextCharacter = text[index + 1];

    if (character === '"' && isQuoted && nextCharacter === '"') {
      currentCell += '"';
      index += 1;
      continue;
    }

    if (character === '"') {
      isQuoted = !isQuoted;
      continue;
    }

    if (character === "," && !isQuoted) {
      currentRow.push(currentCell.trim());
      currentCell = "";
      continue;
    }

    if ((character === "\n" || character === "\r") && !isQuoted) {
      if (character === "\r" && nextCharacter === "\n") {
        index += 1;
      }

      currentRow.push(currentCell.trim());
      if (currentRow.some(Boolean)) {
        rows.push(currentRow);
      }
      currentRow = [];
      currentCell = "";
      continue;
    }

    currentCell += character;
  }

  currentRow.push(currentCell.trim());
  if (currentRow.some(Boolean)) {
    rows.push(currentRow);
  }

  return rows;
};

const normalize = (value: string): string => value.trim().toLowerCase();

const findByName = <TItem>(
  items: TItem[],
  value: string,
  getNames: (item: TItem) => string[],
): TItem | undefined => {
  const normalizedValue = normalize(value);

  return items.find((item) =>
    getNames(item).some((name) => normalize(name) === normalizedValue),
  );
};

export const schedulesToCsv = (schedules: ScheduleEntry[]): string => {
  const rows = schedules.map((schedule) => [
    schedule.dayOfWeek,
    String(schedule.timeSlot.periodNumber),
    schedule.timeSlot.startTime,
    schedule.timeSlot.endTime,
    schedule.teacher.fullName,
    schedule.subject.name,
    formatClassLabel(schedule.class),
    schedule.room?.roomNumber ?? "",
    schedule.notes ?? "",
  ]);

  return [csvHeaders, ...rows]
    .map((row) => row.map((cell) => escapeCsvCell(cell)).join(","))
    .join("\n");
};

export const downloadTextFile = ({
  content,
  fileName,
  mimeType,
}: {
  content: string;
  fileName: string;
  mimeType: string;
}): void => {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");

  anchor.href = url;
  anchor.download = fileName;
  anchor.click();
  URL.revokeObjectURL(url);
};

export const parseScheduleCsv = (
  text: string,
  resources: ScheduleImportResources,
  defaults: Pick<ScheduleFormValues, "teacherId">,
): ScheduleImportResult => {
  const [headerRow, ...dataRows] = parseCsvRows(text);
  const errors: string[] = [];
  const values: ScheduleFormValues[] = [];

  if (!headerRow) {
    return { errors: ["CSV file is empty."], values };
  }

  const headers = headerRow.map((header) => normalize(header));
  const indexOf = (name: string): number => headers.indexOf(name);

  dataRows.forEach((row, rowIndex) => {
    const rowNumber = rowIndex + 2;
    const day = row[indexOf("day")] ?? "";
    const subjectValue = row[indexOf("subject")] ?? "";
    const classValue = row[indexOf("class")] ?? "";
    const roomValue = row[indexOf("room")] ?? "";
    const periodValue = row[indexOf("period")] ?? "";
    const teacherValue = row[indexOf("teacher")] ?? "";
    const notes = row[indexOf("notes")] ?? "";
    const dayOfWeek = weekdays.find((weekday) => normalize(weekday) === normalize(day));
    const subject = findByName(resources.subjects, subjectValue, (subjectOption) => [
      subjectOption.name,
      subjectOption.shortCode,
    ]);
    const schoolClass = findByName(resources.classes, classValue, (classOption) => [
      classOption.name,
      `${classOption.name}-${classOption.section ?? ""}`,
      formatClassLabel(classOption),
    ]);
    const room = findByName(resources.rooms, roomValue, (roomOption) => [roomOption.roomNumber]);
    const teacher = teacherValue
      ? findByName(resources.teachers, teacherValue, (teacherOption) => [
          teacherOption.fullName,
          teacherOption.employeeCode,
        ])
      : undefined;
    const timeSlot = resources.timeSlots.find(
      (slot) => String(slot.periodNumber) === periodValue && !slot.isBreak,
    );

    if (!dayOfWeek || !subject || !schoolClass || (roomValue && !room) || !timeSlot) {
      errors.push(`Row ${rowNumber} could not be matched to existing timetable resources.`);
      return;
    }

    values.push({
      classId: schoolClass.id,
      dayOfWeek,
      notes,
      reason: "Imported from CSV.",
      roomId: room?.id ?? "",
      subjectId: subject.id,
      teacherId: teacher?.id ?? defaults.teacherId,
      timeSlotId: timeSlot.id,
    });
  });

  return { errors, values };
};

export const createPrintableTimetable = (schedules: ScheduleEntry[]): string => {
  const rows = schedules
    .map(
      (schedule) => `
        <tr>
          <td>${schedule.dayOfWeek}</td>
          <td>${formatTimeSlot(schedule.timeSlot)}</td>
          <td>${schedule.subject.name}</td>
          <td>${formatClassLabel(schedule.class)}</td>
          <td>${schedule.room?.roomNumber ?? "Not assigned"}</td>
          <td>${schedule.teacher.fullName}</td>
        </tr>`,
    )
    .join("");

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <title>Printable timetable</title>
  <style>
    body { color: #18181b; font-family: Inter, ui-sans-serif, system-ui, sans-serif; margin: 32px; }
    table { border-collapse: collapse; width: 100%; }
    th, td { border-bottom: 1px solid #e4e4e7; padding: 10px; text-align: left; }
    th { color: #52525b; font-size: 12px; text-transform: uppercase; }
    @media (prefers-color-scheme: dark) {
      body { background: #09090b; color: #fafafa; }
      th, td { border-color: #27272a; }
      th { color: #a1a1aa; }
    }
  </style>
</head>
<body>
  <h1>Timetable</h1>
  <table>
    <thead>
      <tr><th>Day</th><th>Time</th><th>Subject</th><th>Class</th><th>Room</th><th>Teacher</th></tr>
    </thead>
    <tbody>${rows}</tbody>
  </table>
</body>
</html>`;
};

type PrintableWindow = {
  document: {
    close: () => void;
    open: () => void;
    write: (html: string) => void;
  };
  focus: () => void;
  print: () => void;
};

export const openPrintableTimetable = (
  html: string,
  openWindow: () => PrintableWindow | null = () =>
    window.open(
      "",
      "school-scheduler-print",
      "width=1100,height=800",
    ),
): boolean => {
  const printWindow = openWindow();

  if (!printWindow) {
    return false;
  }

  printWindow.document.open();
  printWindow.document.write(html);
  printWindow.document.close();
  printWindow.focus();
  printWindow.print();

  return true;
};
