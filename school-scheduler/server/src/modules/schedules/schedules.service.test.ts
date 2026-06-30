import type {
  Class as SchoolClass,
  Room,
  Schedule,
  SchoolSettings,
  Subject,
  Teacher,
  TimeSlot,
  User,
} from "@prisma/client";
import { DayOfWeek, ScheduleStatus, UserRole } from "@prisma/client";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { z } from "zod";

import { getPrisma } from "../../config/prisma.js";
import { scheduleCreateSchema } from "../../database/database.schemas.js";
import type { ApiError } from "../../utils/api-error.js";
import { createId } from "../../utils/id.js";
import { schedulesService } from "./schedules.service.js";

vi.mock("../../config/prisma.js", () => ({
  getPrisma: vi.fn(),
}));

const mockedGetPrisma = vi.mocked(getPrisma);
const personalScope = { ownerId: "11111111-1111-4111-8111-111111111111", schoolId: null };

type ScheduleActor = {
  email: string;
  role: "Teacher" | "Admin" | "SuperAdmin";
  userId: string;
};

type ScheduleCreateInput = z.infer<typeof scheduleCreateSchema>;

type ScheduleMutationInput = Partial<ScheduleCreateInput>;

type ScheduleWithRelations = Schedule & {
  class: SchoolClass;
  room: Room | null;
  subject: Subject;
  teacher: Teacher;
  timeSlot: TimeSlot;
};

type ScheduleTestDatabase = {
  classes: SchoolClass[];
  rooms: Room[];
  schedules: ScheduleWithRelations[];
  schoolSettings: SchoolSettings | null;
  subjects: Subject[];
  teachers: Teacher[];
  timeSlots: TimeSlot[];
  users: User[];
};

type ScheduleWhereInput = {
  classId?: string;
  dayOfWeek?: DayOfWeek;
  roomId?: string;
  schoolId?: string | null;
  status?: ScheduleStatus;
  subjectId?: string;
  teacher?: {
    userId?: string;
  };
  teacherId?: string;
  timeSlotId?: string;
};

type TestPrismaClient = {
  schoolSettings: {
    findFirst: (input: { where: { schoolId?: string | null } }) => Promise<SchoolSettings | null>;
  };
  schedule: {
    create: (input: {
      data: ScheduleCreateInput;
      include?: unknown;
    }) => Promise<ScheduleWithRelations>;
    delete: (input: { where: { id?: string } }) => Promise<ScheduleWithRelations>;
    findMany: (input: {
      include?: unknown;
      orderBy?: unknown;
      skip?: number;
      take?: number;
      where?: ScheduleWhereInput;
    }) => Promise<ScheduleWithRelations[]>;
    findUnique: (input: {
      include?: unknown;
      where: { id?: string };
    }) => Promise<ScheduleWithRelations | null>;
    update: (input: {
      data: ScheduleMutationInput;
      include?: unknown;
      where: { id?: string };
    }) => Promise<ScheduleWithRelations>;
  };
  teacher: {
    findUnique: (input: { select?: unknown; where: { userId?: string } }) => Promise<{
      id: string;
    } | null>;
  };
  timeSlot: {
    findUnique: (input: { where: { id?: string } }) => Promise<TimeSlot | null>;
  };
};

const now = (): Date => new Date("2026-01-05T08:00:00.000Z");

const makeUser = (overrides: Partial<User> = {}): User => ({
  createdAt: now(),
  email: overrides.email ?? `user-${createId()}@school.test`,
  googleId: overrides.googleId ?? null,
  id: overrides.id ?? createId(),
  isActive: overrides.isActive ?? true,
  passwordHash: overrides.passwordHash ?? null,
  role: overrides.role ?? UserRole.Teacher,
  updatedAt: now(),
});

const makeTeacher = (userId: string, overrides: Partial<Teacher> = {}): Teacher => ({
  avatar: overrides.avatar ?? null,
  color: overrides.color ?? "#2563EB",
  createdAt: now(),
  department: overrides.department ?? "Science",
  employeeCode: overrides.employeeCode ?? `EMP-${createId().slice(0, 8)}`,
  fullName: overrides.fullName ?? "Demo Teacher",
  id: overrides.id ?? createId(),
  phone: overrides.phone ?? null,
  schoolId: overrides.schoolId ?? null,
  updatedAt: now(),
  userId,
});

const makeSubject = (overrides: Partial<Subject> = {}): Subject => ({
  color: overrides.color ?? "#2563EB",
  createdAt: now(),
  id: overrides.id ?? createId(),
  name: overrides.name ?? "Mathematics",
  ownerId: overrides.ownerId ?? null,
  schoolId: overrides.schoolId ?? null,
  shortCode: overrides.shortCode ?? "MATH",
  updatedAt: now(),
});

const makeRoom = (overrides: Partial<Room> = {}): Room => ({
  building: overrides.building ?? "Main",
  capacity: overrides.capacity ?? 40,
  createdAt: now(),
  id: overrides.id ?? createId(),
  ownerId: overrides.ownerId ?? null,
  roomNumber: overrides.roomNumber ?? "101",
  roomType: overrides.roomType ?? "Classroom",
  schoolId: overrides.schoolId ?? null,
  updatedAt: now(),
});

const makeClass = (overrides: Partial<SchoolClass> = {}): SchoolClass => ({
  academicYear: overrides.academicYear ?? "2026-2027",
  createdAt: now(),
  id: overrides.id ?? createId(),
  name: overrides.name ?? "10-A",
  ownerId: overrides.ownerId ?? null,
  schoolId: overrides.schoolId ?? null,
  section: overrides.section ?? "A",
  updatedAt: now(),
});

const makeTimeSlot = (overrides: Partial<TimeSlot> = {}): TimeSlot => ({
  createdAt: now(),
  endTime: overrides.endTime ?? new Date("1970-01-01T09:15:00.000Z"),
  id: overrides.id ?? createId(),
  isBreak: overrides.isBreak ?? false,
  label: overrides.label ?? "Period 1",
  ownerId: overrides.ownerId ?? null,
  periodNumber: overrides.periodNumber ?? 1,
  schoolId: overrides.schoolId ?? null,
  slotType: overrides.slotType ?? "Period",
  sortOrder: overrides.sortOrder ?? 1,
  startTime: overrides.startTime ?? new Date("1970-01-01T08:30:00.000Z"),
  updatedAt: now(),
});

const makeSchoolSettings = (overrides: Partial<SchoolSettings> = {}): SchoolSettings => ({
  academicYear: overrides.academicYear ?? "2026-2027",
  createdAt: now(),
  defaultPeriodLength: overrides.defaultPeriodLength ?? 45,
  id: overrides.id ?? createId(),
  requireApprovalForTeacherEdits: overrides.requireApprovalForTeacherEdits ?? true,
  schoolId: overrides.schoolId ?? null,
  schoolName: overrides.schoolName ?? "Demo School",
  singletonKey: overrides.singletonKey ?? "default",
  timezone: overrides.timezone ?? "UTC",
  updatedAt: now(),
  workingDays: overrides.workingDays ?? [
    DayOfWeek.Monday,
    DayOfWeek.Tuesday,
    DayOfWeek.Wednesday,
    DayOfWeek.Thursday,
    DayOfWeek.Friday,
  ],
});

const findRequired = <TRecord extends { id: string }>(
  records: TRecord[],
  id: string,
  entity: string,
): TRecord => {
  const record = records.find((item) => item.id === id);

  if (!record) {
    throw new Error(`${entity} was not found in the schedule test database.`);
  }

  return record;
};

const createScheduleFromInput = (
  database: ScheduleTestDatabase,
  input: ScheduleCreateInput,
  id = createId(),
): ScheduleWithRelations => {
  const schedule: ScheduleWithRelations = {
    class: findRequired(database.classes, input.classId, "Class"),
    classId: input.classId,
    createdAt: now(),
    dayOfWeek: input.dayOfWeek,
    id,
    notes: input.notes ?? null,
    room: input.roomId
      ? findRequired(database.rooms, input.roomId, "Room")
      : null,
    roomId: input.roomId ?? null,
    schoolId: input.schoolId ?? null,
    status: input.status ?? ScheduleStatus.Published,
    subject: findRequired(database.subjects, input.subjectId, "Subject"),
    subjectId: input.subjectId,
    teacher: findRequired(database.teachers, input.teacherId, "Teacher"),
    teacherId: input.teacherId,
    timeSlot: findRequired(database.timeSlots, input.timeSlotId, "Time slot"),
    timeSlotId: input.timeSlotId,
    updatedAt: now(),
  };

  return schedule;
};

const applyScheduleMutation = (
  database: ScheduleTestDatabase,
  schedule: ScheduleWithRelations,
  input: ScheduleMutationInput,
): ScheduleWithRelations => ({
  ...schedule,
  class: input.classId
    ? findRequired(database.classes, input.classId, "Class")
    : schedule.class,
  classId: input.classId ?? schedule.classId,
  dayOfWeek: input.dayOfWeek ?? schedule.dayOfWeek,
  notes: input.notes === undefined ? schedule.notes : input.notes,
  room: input.roomId ? findRequired(database.rooms, input.roomId, "Room") : schedule.room,
  roomId: input.roomId ?? schedule.roomId,
  status: input.status ?? schedule.status,
  subject: input.subjectId
    ? findRequired(database.subjects, input.subjectId, "Subject")
    : schedule.subject,
  subjectId: input.subjectId ?? schedule.subjectId,
  teacher: input.teacherId
    ? findRequired(database.teachers, input.teacherId, "Teacher")
    : schedule.teacher,
  teacherId: input.teacherId ?? schedule.teacherId,
  timeSlot: input.timeSlotId
    ? findRequired(database.timeSlots, input.timeSlotId, "Time slot")
    : schedule.timeSlot,
  timeSlotId: input.timeSlotId ?? schedule.timeSlotId,
  updatedAt: now(),
});

const matchesScheduleWhere = (
  schedule: ScheduleWithRelations,
  where: ScheduleWhereInput,
): boolean =>
  Object.entries(where).every(([key, value]) => {
    if (value === undefined) {
      return true;
    }

    if (key === "teacher") {
      return schedule.teacher.userId === where.teacher?.userId;
    }

    return schedule[key as keyof ScheduleWhereInput] === value;
  });

const createScheduleTestPrisma = (database: ScheduleTestDatabase): TestPrismaClient => ({
  schoolSettings: {
    findFirst: async () => database.schoolSettings,
  },
  schedule: {
    create: async ({ data }) => {
      const schedule = createScheduleFromInput(database, data);

      database.schedules.push(schedule);

      return schedule;
    },
    delete: async ({ where }) => {
      const index = database.schedules.findIndex((schedule) => schedule.id === where.id);

      if (index === -1) {
        throw new Error("Schedule was not found.");
      }

      const [deletedSchedule] = database.schedules.splice(index, 1);

      if (!deletedSchedule) {
        throw new Error("Schedule delete failed.");
      }

      return deletedSchedule;
    },
    findMany: async ({ skip = 0, take = 100, where = {} }) =>
      database.schedules
        .filter((schedule) => matchesScheduleWhere(schedule, where))
        .slice(skip, skip + take),
    findUnique: async ({ where }) =>
      database.schedules.find((schedule) => schedule.id === where.id) ?? null,
    update: async ({ data, where }) => {
      const index = database.schedules.findIndex((schedule) => schedule.id === where.id);

      if (index === -1) {
        throw new Error("Schedule was not found.");
      }

      const existingSchedule = database.schedules[index];

      if (!existingSchedule) {
        throw new Error("Schedule was not found.");
      }

      const updatedSchedule = applyScheduleMutation(database, existingSchedule, data);

      database.schedules[index] = updatedSchedule;

      return updatedSchedule;
    },
  },
  teacher: {
    findUnique: async ({ where }) => {
      const teacher =
        database.teachers.find((item) => item.userId === where.userId) ?? null;

      return teacher ? { id: teacher.id } : null;
    },
  },
  timeSlot: {
    findUnique: async ({ where }) =>
      database.timeSlots.find((timeSlot) => timeSlot.id === where.id) ?? null,
  },
});

const setupScheduleTest = () => {
  const teacherUser = makeUser({
    email: "teacher@school.test",
    id: personalScope.ownerId ?? undefined,
    role: UserRole.Teacher,
  });
  const otherTeacherUser = makeUser({
    email: "other.teacher@school.test",
    role: UserRole.Teacher,
  });
  const adminUser = makeUser({
    email: "admin@school.test",
    role: UserRole.Admin,
  });
  const teacher = makeTeacher(teacherUser.id, {
    fullName: "Ada Lovelace",
  });
  const otherTeacher = makeTeacher(otherTeacherUser.id, {
    fullName: "Grace Hopper",
  });
  const subject = makeSubject();
  const room = makeRoom();
  const schoolClass = makeClass();
  const timeSlot = makeTimeSlot();
  subject.ownerId = teacherUser.id;
  room.ownerId = teacherUser.id;
  schoolClass.ownerId = teacherUser.id;
  timeSlot.ownerId = teacherUser.id;
  const database: ScheduleTestDatabase = {
    classes: [schoolClass],
    rooms: [room],
    schedules: [],
    schoolSettings: makeSchoolSettings(),
    subjects: [subject],
    teachers: [teacher, otherTeacher],
    timeSlots: [timeSlot],
    users: [teacherUser, otherTeacherUser, adminUser],
  };
  const baseInput: ScheduleCreateInput = {
    classId: schoolClass.id,
    dayOfWeek: DayOfWeek.Monday,
    notes: "Room setup needed.",
    roomId: room.id,
    status: ScheduleStatus.Published,
    subjectId: subject.id,
    teacherId: teacher.id,
    timeSlotId: timeSlot.id,
  };

  mockedGetPrisma.mockResolvedValue(
    createScheduleTestPrisma(database) as unknown as Awaited<
      ReturnType<typeof getPrisma>
    >,
  );

  return {
    actors: {
      admin: {
        email: adminUser.email,
        role: "Admin",
        userId: adminUser.id,
      } satisfies ScheduleActor,
      otherTeacher: {
        email: otherTeacherUser.email,
        role: "Teacher",
        userId: otherTeacherUser.id,
      } satisfies ScheduleActor,
      teacher: {
        email: teacherUser.email,
        role: "Teacher",
        userId: teacherUser.id,
      } satisfies ScheduleActor,
    },
    baseInput,
    database,
    records: {
      otherTeacher,
      teacher,
    },
  };
};

describe("schedulesService", () => {
  beforeEach(() => {
    mockedGetPrisma.mockReset();
  });

  it("creates published schedules for admins", async () => {
    const { actors, baseInput, database, records } = setupScheduleTest();

    const schedule = await schedulesService.createSchedule(
      actors.admin,
      {
        ...baseInput,
        teacherId: records.otherTeacher.id,
      },
      personalScope,
    );

    expect(schedule.teacherId).toBe(records.otherTeacher.id);
    expect(schedule.status).toBe(ScheduleStatus.Published);
    expect(database.schedules).toHaveLength(1);
  });

  it("creates a schedule without a room", async () => {
    const { actors, baseInput } = setupScheduleTest();

    const schedule = await schedulesService.createSchedule(
      actors.teacher,
      {
        ...baseInput,
        roomId: null,
      },
      personalScope,
    );

    expect(schedule.roomId).toBeNull();
    expect(schedule.room).toBeNull();
  });

  it("skips room conflicts when neither schedule has a room", async () => {
    const { actors, baseInput, database, records } = setupScheduleTest();
    const otherClass = makeClass({
      name: "10-B",
      ownerId: personalScope.ownerId,
      section: "B",
    });

    database.classes.push(otherClass);

    await schedulesService.createSchedule(
      actors.teacher,
      {
        ...baseInput,
        roomId: null,
      },
      personalScope,
    );

    await expect(
      schedulesService.createSchedule(
        actors.admin,
        {
          ...baseInput,
          classId: otherClass.id,
          roomId: null,
          teacherId: records.otherTeacher.id,
        },
        personalScope,
      ),
    ).resolves.toMatchObject({
      roomId: null,
      teacherId: records.otherTeacher.id,
    });
  });

  it("blocks teachers from publishing schedules directly", async () => {
    const { actors, baseInput } = setupScheduleTest();

    await expect(
      schedulesService.createSchedule(actors.teacher, baseInput, { schoolId: "11111111-1111-4111-8111-111111111111" }),
    ).rejects.toMatchObject({
      code: "SCHEDULE_REQUIRES_APPROVAL",
      statusCode: 403,
    } satisfies Partial<ApiError>);
  });

  it("blocks teachers from updating schedules directly", async () => {
    const { actors, baseInput } = setupScheduleTest();
    const schedule = await schedulesService.createSchedule(actors.admin, baseInput, personalScope);

    await expect(
      schedulesService.updateSchedule(
        actors.teacher,
        schedule.id,
        {
          notes: "Bring calculators.",
        },
        { schoolId: "11111111-1111-4111-8111-111111111111" },
      ),
    ).rejects.toMatchObject({
      code: "SCHEDULE_REQUIRES_APPROVAL",
      statusCode: 403,
    } satisfies Partial<ApiError>);
  });

  it("blocks teachers from deleting schedules directly", async () => {
    const { actors, baseInput } = setupScheduleTest();
    const schedule = await schedulesService.createSchedule(actors.admin, baseInput, personalScope);

    await expect(
      schedulesService.deleteSchedule(
        actors.teacher,
        schedule.id,
        { schoolId: "11111111-1111-4111-8111-111111111111" },
      ),
    ).rejects.toMatchObject({
      code: "SCHEDULE_REQUIRES_APPROVAL",
      statusCode: 403,
    } satisfies Partial<ApiError>);
  });

  it("deletes schedules for admins", async () => {
    const { actors, baseInput, database } = setupScheduleTest();
    const schedule = await schedulesService.createSchedule(actors.admin, baseInput, personalScope);

    await schedulesService.deleteSchedule(actors.admin, schedule.id, personalScope);

    expect(database.schedules).toHaveLength(0);
  });

  it("filters schedules by subject and time slot", async () => {
    const { actors, baseInput } = setupScheduleTest();

    await schedulesService.createSchedule(actors.admin, baseInput, personalScope);

    const matchingSchedules = await schedulesService.listSchedules({
      limit: 100,
      offset: 0,
      status: ScheduleStatus.Published,
      subjectId: baseInput.subjectId,
      timeSlotId: baseInput.timeSlotId,
    }, personalScope);

    expect(matchingSchedules).toHaveLength(1);
  });

  it("rejects direct admin writes with schedule conflicts", async () => {
    const { actors, baseInput } = setupScheduleTest();

    await schedulesService.createSchedule(actors.admin, baseInput, personalScope);

    await expect(
      schedulesService.createSchedule(actors.admin, baseInput, personalScope),
    ).rejects.toMatchObject({
      code: "SCHEDULE_CONFLICT",
      statusCode: 409,
    } satisfies Partial<ApiError>);
  });

  it("validates schedule create payloads", () => {
    const invalidPayload = scheduleCreateSchema.safeParse({
      dayOfWeek: DayOfWeek.Monday,
      notes: "Missing relational IDs.",
    });

    expect(invalidPayload.success).toBe(false);
  });
});
