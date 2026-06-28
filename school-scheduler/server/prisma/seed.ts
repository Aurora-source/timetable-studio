import { createHash } from "node:crypto";

import {
  AuditAction,
  DayOfWeek,
  NotificationType,
  PrismaClient,
  ScheduleRequestStatus,
  ScheduleStatus,
  UserRole,
  type Class as SchoolClass,
  type Prisma,
  type Room,
  type Subject,
  type Teacher,
  type TimeSlot,
  type User,
} from "@prisma/client";
import argon2 from "argon2";

const prisma = new PrismaClient();

const academicYear = "2026-2027";
const demoPassword = "SchoolScheduler#2026";
const accentColors = [
  "#2563EB",
  "#16A34A",
  "#DC2626",
  "#9333EA",
  "#0891B2",
  "#CA8A04",
  "#DB2777",
  "#4F46E5",
];

const pick = <TValue>(items: readonly TValue[], index: number): TValue => {
  const item = items[index % items.length];

  if (!item) {
    throw new Error("Cannot pick from an empty collection.");
  }

  return item;
};

const hashPassword = async (password: string): Promise<string> => {
  return argon2.hash(password, {
    memoryCost: 19_456,
    parallelism: 1,
    timeCost: 2,
    type: argon2.argon2id,
  });
};

const hashToken = (token: string): string =>
  createHash("sha256").update(token).digest("hex");

const time = (value: string): Date => new Date(`1970-01-01T${value}.000Z`);

const resetDatabase = async (): Promise<void> => {
  await prisma.refreshToken.deleteMany();
  await prisma.notification.deleteMany();
  await prisma.auditLog.deleteMany();
  await prisma.scheduleRequest.deleteMany();
  await prisma.schedule.deleteMany();
  await prisma.teacher.deleteMany();
  await prisma.user.deleteMany();
  await prisma.subject.deleteMany();
  await prisma.room.deleteMany();
  await prisma.class.deleteMany();
  await prisma.timeSlot.deleteMany();
  await prisma.schoolSettings.deleteMany();
};

const createUser = async (
  email: string,
  role: UserRole,
  options: { googleId?: string | null } = {},
): Promise<User> =>
  prisma.user.create({
    data: {
      email,
      googleId: options.googleId,
      isActive: true,
      passwordHash: await hashPassword(demoPassword),
      role,
    },
  });

const seedUsersAndTeachers = async (): Promise<{
  admins: User[];
  superAdmin: User;
  teacherUsers: User[];
  teachers: Teacher[];
}> => {
  const superAdmin = await createUser("super.admin@greenfield.edu", UserRole.SuperAdmin);
  const admins = await Promise.all([
    createUser("admin.office@greenfield.edu", UserRole.Admin),
    createUser("admin.academics@greenfield.edu", UserRole.Admin, {
      googleId: "google-admin-academics",
    }),
  ]);

  const teacherProfiles = [
    ["Aarav Sharma", "Mathematics", "555-0101"],
    ["Sara Williams", "Science", "555-0102"],
    ["John Miller", "English", "555-0103"],
    ["Fatima Khan", "Humanities", "555-0104"],
    ["Maya Patel", "Computer Science", "555-0105"],
    ["Daniel Chen", "Mathematics", "555-0106"],
    ["Olivia Brown", "Science", "555-0107"],
    ["Noah Garcia", "Languages", "555-0108"],
    ["Emma Wilson", "Arts", "555-0109"],
    ["Liam Johnson", "Physical Education", "555-0110"],
    ["Priya Nair", "Science", "555-0111"],
    ["James Anderson", "Mathematics", "555-0112"],
    ["Sophia Martinez", "English", "555-0113"],
    ["Ethan Davis", "Humanities", "555-0114"],
    ["Isabella Moore", "Computer Science", "555-0115"],
    ["Lucas Thomas", "Languages", "555-0116"],
    ["Amina Yusuf", "Arts", "555-0117"],
    ["Mason Lee", "Science", "555-0118"],
    ["Grace Taylor", "Mathematics", "555-0119"],
    ["Henry Clark", "Commerce", "555-0120"],
  ] as const;

  const teachers: Teacher[] = [];
  const teacherUsers: User[] = [];

  for (const [index, [fullName, department, phone]] of teacherProfiles.entries()) {
    const emailName = fullName.toLowerCase().replace(/\s+/g, ".");
    const user = await createUser(
      `${emailName}@greenfield.edu`,
      UserRole.Teacher,
      index % 4 === 0 ? { googleId: `google-teacher-${index + 1}` } : {},
    );
    const teacher = await prisma.teacher.create({
      data: {
        avatar: null,
        color: pick(accentColors, index),
        department,
        employeeCode: `TCH-${String(index + 1).padStart(3, "0")}`,
        fullName,
        phone,
        userId: user.id,
      },
    });

    teacherUsers.push(user);
    teachers.push(teacher);
  }

  return { admins, superAdmin, teacherUsers, teachers };
};

const seedSubjects = async (): Promise<Subject[]> => {
  const subjects = [
    ["Mathematics", "MATH"],
    ["English Literature", "ENG"],
    ["Physics", "PHY"],
    ["Chemistry", "CHEM"],
    ["Biology", "BIO"],
    ["History", "HIST"],
    ["Geography", "GEO"],
    ["Computer Science", "CS"],
    ["Economics", "ECO"],
    ["Civics", "CIV"],
    ["Hindi", "HIN"],
    ["French", "FR"],
    ["Art", "ART"],
    ["Physical Education", "PE"],
    ["Business Studies", "BUS"],
  ] as const;

  return Promise.all(
    subjects.map(([name, shortCode], index) =>
      prisma.subject.create({
        data: {
          color: pick(accentColors, index),
          name,
          shortCode,
        },
      }),
    ),
  );
};

const seedRooms = async (): Promise<Room[]> => {
  const buildings = [
    "North Block",
    "South Block",
    "Science Wing",
    "Arts Wing",
    "Library",
  ];
  const roomTypes = [
    "Classroom",
    "Computer Lab",
    "Physics Lab",
    "Library",
    "Seminar Hall",
  ] as const;

  return Promise.all(
    Array.from({ length: 30 }, (_value, index) => {
      const roomType = pick(roomTypes, index);
      const building = pick(buildings, index);
      const roomPrefix = roomType === "Computer Lab" ? "LAB" : "R";

      return prisma.room.create({
        data: {
          building,
          capacity: roomType === "Seminar Hall" ? 90 : 32 + (index % 5) * 4,
          roomNumber: `${roomPrefix}-${String(index + 101).padStart(3, "0")}`,
          roomType,
        },
      });
    }),
  );
};

const seedClasses = async (): Promise<SchoolClass[]> => {
  const grades = ["8", "9", "10", "11", "12"];
  const sections = ["A", "B", "C", "D", "E"];

  return Promise.all(
    grades.flatMap((grade) =>
      sections.map((section) =>
        prisma.class.create({
          data: {
            academicYear,
            name: `${grade}-${section}`,
            section,
          },
        }),
      ),
    ),
  );
};

const seedTimeSlots = async (): Promise<TimeSlot[]> => {
  const slots = [
    [1, "08:30:00", "09:15:00", false],
    [2, "09:20:00", "10:05:00", false],
    [3, "10:10:00", "10:55:00", false],
    [4, "11:00:00", "11:20:00", true],
    [5, "11:25:00", "12:10:00", false],
    [6, "12:15:00", "13:00:00", false],
    [7, "13:45:00", "14:30:00", false],
    [8, "14:35:00", "15:20:00", false],
  ] as const;

  return Promise.all(
    slots.map(([periodNumber, startTime, endTime, isBreak]) =>
      prisma.timeSlot.create({
        data: {
          endTime: time(endTime),
          isBreak,
          label: isBreak ? "Break" : `Period ${periodNumber}`,
          periodNumber,
          slotType: isBreak ? "Break" : "Period",
          sortOrder: periodNumber,
          startTime: time(startTime),
        },
      }),
    ),
  );
};

const seedSchedules = async (
  teachers: Teacher[],
  classes: SchoolClass[],
  subjects: Subject[],
  rooms: Room[],
  timeSlots: TimeSlot[],
): Promise<void> => {
  const workingDays = [
    DayOfWeek.Monday,
    DayOfWeek.Tuesday,
    DayOfWeek.Wednesday,
    DayOfWeek.Thursday,
    DayOfWeek.Friday,
  ];
  const teachingSlots = timeSlots.filter((slot) => !slot.isBreak);
  const occupiedTeachers = new Set<string>();
  const occupiedRooms = new Set<string>();
  const occupiedClasses = new Set<string>();
  const schedules: Prisma.ScheduleCreateManyInput[] = [];

  scheduleLoop: for (const [dayIndex, dayOfWeek] of workingDays.entries()) {
    for (const [slotIndex, slot] of teachingSlots.entries()) {
      for (const [classIndex, schoolClass] of classes.entries()) {
        if (schedules.length >= 225) {
          break scheduleLoop;
        }

        const classKey = `${schoolClass.id}:${dayOfWeek}:${slot.id}`;

        if (occupiedClasses.has(classKey)) {
          continue;
        }

        const subject = pick(subjects, classIndex + slotIndex + dayIndex);
        let teacher = pick(teachers, classIndex + slotIndex * 2 + dayIndex);
        let room = pick(rooms, classIndex * 3 + slotIndex + dayIndex);

        for (let attempt = 0; attempt < teachers.length; attempt += 1) {
          const candidate = pick(
            teachers,
            classIndex + slotIndex * 2 + dayIndex + attempt,
          );
          const key = `${candidate.id}:${dayOfWeek}:${slot.id}`;

          if (!occupiedTeachers.has(key)) {
            teacher = candidate;
            break;
          }
        }

        for (let attempt = 0; attempt < rooms.length; attempt += 1) {
          const candidate = pick(rooms, classIndex * 3 + slotIndex + dayIndex + attempt);
          const key = `${candidate.id}:${dayOfWeek}:${slot.id}`;

          if (!occupiedRooms.has(key)) {
            room = candidate;
            break;
          }
        }

        const teacherKey = `${teacher.id}:${dayOfWeek}:${slot.id}`;
        const roomKey = `${room.id}:${dayOfWeek}:${slot.id}`;

        if (occupiedTeachers.has(teacherKey) || occupiedRooms.has(roomKey)) {
          continue;
        }

        occupiedTeachers.add(teacherKey);
        occupiedRooms.add(roomKey);
        occupiedClasses.add(classKey);

        schedules.push({
          classId: schoolClass.id,
          dayOfWeek,
          notes: null,
          roomId: room.id,
          status: ScheduleStatus.Published,
          subjectId: subject.id,
          teacherId: teacher.id,
          timeSlotId: slot.id,
        });
      }
    }
  }

  await prisma.schedule.createMany({ data: schedules });
};

const seedWorkflowData = async (
  users: User[],
  teachers: Teacher[],
  subjects: Subject[],
  rooms: Room[],
  timeSlots: TimeSlot[],
  superAdmin: User,
  settingsId: string,
): Promise<void> => {
  const schedules = await prisma.schedule.findMany({
    orderBy: [{ createdAt: "asc" }],
    take: 8,
  });

  await prisma.scheduleRequest.createMany({
    data: schedules.slice(0, 6).map((schedule, index) => ({
      comments: index === 1 ? "Approved after room availability review." : null,
      proposedDayOfWeek: index % 3 === 0 ? DayOfWeek.Wednesday : schedule.dayOfWeek,
      proposedNotes: "Teacher requested a small adjustment for lab availability.",
      proposedRoomId: pick(rooms, index + 4).id,
      proposedSubjectId: pick(subjects, index + 2).id,
      proposedTeacherId: pick(teachers, index + 1).id,
      proposedTimeSlotId: pick(
        timeSlots.filter((slot) => !slot.isBreak),
        index + 1,
      ).id,
      reason: "Requested to improve classroom fit and teacher availability.",
      requestStatus:
        index === 1
          ? ScheduleRequestStatus.Approved
          : index === 2
            ? ScheduleRequestStatus.Rejected
            : ScheduleRequestStatus.Pending,
      reviewedAt: index === 1 || index === 2 ? new Date() : null,
      reviewedById: index === 1 || index === 2 ? superAdmin.id : null,
      scheduleId: schedule.id,
      teacherId: schedule.teacherId,
    })),
  });

  await prisma.notification.createMany({
    data: Array.from({ length: 15 }, (_value, index) => ({
      isRead: index % 5 === 0,
      message:
        index % 3 === 0
          ? "A timetable request is waiting for review."
          : "Your schedule foundation data is ready.",
      title: index % 3 === 0 ? "Pending schedule request" : "Schedule update",
      type: index % 3 === 0 ? NotificationType.Request : NotificationType.Schedule,
      userId: pick(users, index).id,
    })),
  });

  await prisma.refreshToken.createMany({
    data: users.slice(0, 3).map((user, index) => ({
      expiresAt: new Date(Date.now() + (index + 1) * 7 * 24 * 60 * 60 * 1000),
      revokedAt: null,
      tokenHash: hashToken(`demo-refresh-token-${user.id}`),
      userId: user.id,
    })),
  });

  await prisma.auditLog.createMany({
    data: [
      {
        action: AuditAction.Create,
        actorId: superAdmin.id,
        entity: "SchoolSettings",
        entityId: settingsId,
        newData: { academicYear, schoolName: "Greenfield Public School" },
        previousData: {},
      },
      {
        action: AuditAction.Generate,
        actorId: superAdmin.id,
        entity: "Schedule",
        entityId: pick(schedules, 0).id,
        newData: { generatedRecords: 225 },
        previousData: {},
      },
      {
        action: AuditAction.Approve,
        actorId: superAdmin.id,
        entity: "ScheduleRequest",
        entityId: pick(schedules, 1).id,
        newData: { status: "Approved" },
        previousData: { status: "Pending" },
      },
      {
        action: AuditAction.Reject,
        actorId: superAdmin.id,
        entity: "ScheduleRequest",
        entityId: pick(schedules, 2).id,
        newData: { status: "Rejected" },
        previousData: { status: "Pending" },
      },
    ],
  });
};

const main = async (): Promise<void> => {
  await resetDatabase();

  const { admins, superAdmin, teacherUsers, teachers } = await seedUsersAndTeachers();
  const subjects = await seedSubjects();
  const rooms = await seedRooms();
  const classes = await seedClasses();
  const timeSlots = await seedTimeSlots();

  const settings = await prisma.schoolSettings.create({
    data: {
      academicYear,
      defaultPeriodLength: 45,
      requireApprovalForTeacherEdits: true,
      schoolName: "Greenfield Public School",
      singletonKey: "default",
      timezone: "Asia/Kolkata",
      workingDays: [
        DayOfWeek.Monday,
        DayOfWeek.Tuesday,
        DayOfWeek.Wednesday,
        DayOfWeek.Thursday,
        DayOfWeek.Friday,
      ],
    },
  });

  await seedSchedules(teachers, classes, subjects, rooms, timeSlots);
  await seedWorkflowData(
    [superAdmin, ...admins, ...teacherUsers],
    teachers,
    subjects,
    rooms,
    timeSlots,
    superAdmin,
    settings.id,
  );

  await prisma.auditLog.create({
    data: {
      action: AuditAction.Update,
      actorId: superAdmin.id,
      entity: "SchoolSettings",
      entityId: settings.id,
      newData: { seeded: true },
      previousData: {},
    },
  });

  console.info("Seed completed.");
  console.info(`Demo password for all seeded users: ${demoPassword}`);
};

main()
  .catch((error: unknown) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
