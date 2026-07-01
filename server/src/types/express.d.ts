import type { UserRole } from "@school-scheduler/shared";

declare global {
  namespace Express {
    interface Request {
      auth?: {
        userId: string;
        email: string;
        role: UserRole;
      };
      requestId?: string;
    }

    interface User {
      id: string;
      email?: string;
      role: UserRole;
      provider: "jwt" | "google";
    }
  }
}

export {};
