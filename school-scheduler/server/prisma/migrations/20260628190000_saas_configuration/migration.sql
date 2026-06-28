-- Make room categories school-defined instead of enum-bound.
ALTER TABLE "rooms" ALTER COLUMN "room_type" TYPE VARCHAR(80) USING "room_type"::text;
DROP TYPE IF EXISTS "RoomType";

-- Turn global periods into tenant-scoped timeline entries.
ALTER TABLE "time_slots" ADD COLUMN "school_id" UUID;
ALTER TABLE "time_slots" ADD COLUMN "owner_id" UUID;
ALTER TABLE "time_slots" ADD COLUMN "label" VARCHAR(120) NOT NULL DEFAULT 'Period';
ALTER TABLE "time_slots" ADD COLUMN "slot_type" VARCHAR(80) NOT NULL DEFAULT 'Period';
ALTER TABLE "time_slots" ADD COLUMN "sort_order" INTEGER NOT NULL DEFAULT 0;

UPDATE "time_slots"
SET
  "label" = CASE WHEN "is_break" THEN 'Break' ELSE CONCAT('Period ', "period_number"::text) END,
  "slot_type" = CASE WHEN "is_break" THEN 'Break' ELSE 'Period' END,
  "sort_order" = "period_number";

ALTER TABLE "time_slots" DROP CONSTRAINT IF EXISTS "time_slots_period_number_key";
CREATE UNIQUE INDEX "time_slots_school_id_period_number_key" ON "time_slots"("school_id", "period_number");
CREATE INDEX "time_slots_school_id_idx" ON "time_slots"("school_id");
CREATE INDEX "time_slots_slot_type_idx" ON "time_slots"("slot_type");

ALTER TABLE "time_slots"
ADD CONSTRAINT "time_slots_school_id_fkey"
FOREIGN KEY ("school_id") REFERENCES "schools"("id") ON DELETE SET NULL ON UPDATE CASCADE;

ALTER TABLE "subjects" ADD COLUMN "owner_id" UUID;
ALTER TABLE "rooms" ADD COLUMN "owner_id" UUID;
ALTER TABLE "classes" ADD COLUMN "owner_id" UUID;

CREATE INDEX "subjects_owner_id_idx" ON "subjects"("owner_id");
CREATE INDEX "rooms_owner_id_idx" ON "rooms"("owner_id");
CREATE INDEX "classes_owner_id_idx" ON "classes"("owner_id");
CREATE INDEX "time_slots_owner_id_idx" ON "time_slots"("owner_id");

ALTER TABLE "subjects"
ADD CONSTRAINT "subjects_owner_id_fkey"
FOREIGN KEY ("owner_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "rooms"
ADD CONSTRAINT "rooms_owner_id_fkey"
FOREIGN KEY ("owner_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "classes"
ADD CONSTRAINT "classes_owner_id_fkey"
FOREIGN KEY ("owner_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "time_slots"
ADD CONSTRAINT "time_slots_owner_id_fkey"
FOREIGN KEY ("owner_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- School policy: direct teacher edits vs approval workflow.
ALTER TABLE "school_settings"
ADD COLUMN "require_approval_for_teacher_edits" BOOLEAN NOT NULL DEFAULT true;

-- Scope school-owned catalog uniqueness to each tenant.
ALTER TABLE "subjects" DROP CONSTRAINT IF EXISTS "subjects_short_code_key";
ALTER TABLE "rooms" DROP CONSTRAINT IF EXISTS "rooms_room_number_key";
ALTER TABLE "classes" DROP CONSTRAINT IF EXISTS "classes_name_section_academic_year_key";

CREATE UNIQUE INDEX "subjects_school_id_short_code_key" ON "subjects"("school_id", "short_code");
CREATE UNIQUE INDEX "subjects_owner_id_short_code_key" ON "subjects"("owner_id", "short_code");
CREATE UNIQUE INDEX "rooms_school_id_room_number_key" ON "rooms"("school_id", "room_number");
CREATE UNIQUE INDEX "rooms_owner_id_room_number_key" ON "rooms"("owner_id", "room_number");
CREATE UNIQUE INDEX "classes_school_id_name_section_academic_year_key" ON "classes"(
  "school_id",
  "name",
  "section",
  "academic_year"
);
CREATE UNIQUE INDEX "classes_owner_id_name_section_academic_year_key" ON "classes"(
  "owner_id",
  "name",
  "section",
  "academic_year"
);
CREATE UNIQUE INDEX "time_slots_owner_id_period_number_key" ON "time_slots"("owner_id", "period_number");
