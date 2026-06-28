import type { PrismaClient } from "@prisma/client";

let prisma: PrismaClient | null = null;

export const getPrisma = async (): Promise<PrismaClient> => {
  if (prisma) {
    return prisma;
  }

  const { PrismaClient } = await import("@prisma/client");
  prisma = new PrismaClient({
    log: ["error", "warn"],
  });

  return prisma;
};

export const disconnectPrisma = async (): Promise<void> => {
  if (!prisma) {
    return;
  }

  await prisma.$disconnect();
  prisma = null;
};
