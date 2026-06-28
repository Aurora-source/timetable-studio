-- Multi-school SaaS tenant boundary and invitations.
ALTER TYPE "UserRole" ADD VALUE IF NOT EXISTS 'PlatformAdmin';
ALTER TYPE "UserRole" ADD VALUE IF NOT EXISTS 'SchoolOwner';
ALTER TYPE "UserRole" ADD VALUE IF NOT EXISTS 'SchoolAdmin';
ALTER TYPE "UserRole" ADD VALUE IF NOT EXISTS 'PersonalTeacher';

CREATE TYPE "SchoolMemberRole" AS ENUM ('SchoolOwner', 'SchoolAdmin', 'Teacher');
CREATE TYPE "InvitationStatus" AS ENUM ('Pending', 'Accepted', 'Revoked', 'Expired');

CREATE TABLE "schools" (
  "id" UUID NOT NULL,
  "name" VARCHAR(180) NOT NULL,
  "slug" VARCHAR(120) NOT NULL,
  "logo" TEXT,
  "country" VARCHAR(120),
  "timezone" VARCHAR(80) NOT NULL DEFAULT 'UTC',
  "academic_year" VARCHAR(24) NOT NULL,
  "owner_id" UUID NOT NULL,
  "is_active" BOOLEAN NOT NULL DEFAULT true,
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "schools_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "school_memberships" (
  "id" UUID NOT NULL,
  "school_id" UUID NOT NULL,
  "user_id" UUID NOT NULL,
  "role" "SchoolMemberRole" NOT NULL,
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "school_memberships_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "invitations" (
  "id" UUID NOT NULL,
  "school_id" UUID NOT NULL,
  "email" VARCHAR(255) NOT NULL,
  "token_hash" TEXT NOT NULL,
  "role" "SchoolMemberRole" NOT NULL,
  "status" "InvitationStatus" NOT NULL DEFAULT 'Pending',
  "invited_by_id" UUID NOT NULL,
  "accepted_by_id" UUID,
  "expires_at" TIMESTAMP(3) NOT NULL,
  "accepted_at" TIMESTAMP(3),
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "invitations_pkey" PRIMARY KEY ("id")
);

ALTER TABLE "teachers" ADD COLUMN "school_id" UUID;
ALTER TABLE "subjects" ADD COLUMN "school_id" UUID;
ALTER TABLE "rooms" ADD COLUMN "school_id" UUID;
ALTER TABLE "classes" ADD COLUMN "school_id" UUID;
ALTER TABLE "schedules" ADD COLUMN "school_id" UUID;
ALTER TABLE "schedule_requests" ADD COLUMN "school_id" UUID;
ALTER TABLE "notifications" ADD COLUMN "school_id" UUID;
ALTER TABLE "audit_logs" ADD COLUMN "school_id" UUID;
ALTER TABLE "school_settings" ADD COLUMN "school_id" UUID;

CREATE UNIQUE INDEX "schools_slug_key" ON "schools"("slug");
CREATE INDEX "schools_owner_id_idx" ON "schools"("owner_id");
CREATE INDEX "schools_is_active_idx" ON "schools"("is_active");
CREATE UNIQUE INDEX "school_memberships_school_id_user_id_key" ON "school_memberships"("school_id", "user_id");
CREATE INDEX "school_memberships_user_id_idx" ON "school_memberships"("user_id");
CREATE INDEX "school_memberships_school_id_role_idx" ON "school_memberships"("school_id", "role");
CREATE UNIQUE INDEX "invitations_token_hash_key" ON "invitations"("token_hash");
CREATE INDEX "invitations_school_id_idx" ON "invitations"("school_id");
CREATE INDEX "invitations_email_idx" ON "invitations"("email");
CREATE INDEX "invitations_status_idx" ON "invitations"("status");
CREATE INDEX "teachers_school_id_idx" ON "teachers"("school_id");
CREATE INDEX "subjects_school_id_idx" ON "subjects"("school_id");
CREATE INDEX "rooms_school_id_idx" ON "rooms"("school_id");
CREATE INDEX "classes_school_id_idx" ON "classes"("school_id");
CREATE INDEX "schedules_school_id_idx" ON "schedules"("school_id");
CREATE INDEX "schedule_requests_school_id_idx" ON "schedule_requests"("school_id");
CREATE INDEX "notifications_school_id_idx" ON "notifications"("school_id");
CREATE INDEX "audit_logs_school_id_idx" ON "audit_logs"("school_id");
CREATE UNIQUE INDEX "school_settings_school_id_key" ON "school_settings"("school_id");

ALTER TABLE "schools" ADD CONSTRAINT "schools_owner_id_fkey" FOREIGN KEY ("owner_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "school_memberships" ADD CONSTRAINT "school_memberships_school_id_fkey" FOREIGN KEY ("school_id") REFERENCES "schools"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "school_memberships" ADD CONSTRAINT "school_memberships_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "invitations" ADD CONSTRAINT "invitations_school_id_fkey" FOREIGN KEY ("school_id") REFERENCES "schools"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "invitations" ADD CONSTRAINT "invitations_invited_by_id_fkey" FOREIGN KEY ("invited_by_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "teachers" ADD CONSTRAINT "teachers_school_id_fkey" FOREIGN KEY ("school_id") REFERENCES "schools"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "subjects" ADD CONSTRAINT "subjects_school_id_fkey" FOREIGN KEY ("school_id") REFERENCES "schools"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "rooms" ADD CONSTRAINT "rooms_school_id_fkey" FOREIGN KEY ("school_id") REFERENCES "schools"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "classes" ADD CONSTRAINT "classes_school_id_fkey" FOREIGN KEY ("school_id") REFERENCES "schools"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "schedules" ADD CONSTRAINT "schedules_school_id_fkey" FOREIGN KEY ("school_id") REFERENCES "schools"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "schedule_requests" ADD CONSTRAINT "schedule_requests_school_id_fkey" FOREIGN KEY ("school_id") REFERENCES "schools"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "notifications" ADD CONSTRAINT "notifications_school_id_fkey" FOREIGN KEY ("school_id") REFERENCES "schools"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "audit_logs" ADD CONSTRAINT "audit_logs_school_id_fkey" FOREIGN KEY ("school_id") REFERENCES "schools"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "school_settings" ADD CONSTRAINT "school_settings_school_id_fkey" FOREIGN KEY ("school_id") REFERENCES "schools"("id") ON DELETE CASCADE ON UPDATE CASCADE;
