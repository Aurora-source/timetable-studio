-- The original period constraint was created as an index, so DROP CONSTRAINT did not remove it.
ALTER TABLE "time_slots"
DROP CONSTRAINT IF EXISTS "time_slots_period_number_key";

DROP INDEX IF EXISTS "time_slots_period_number_key";

-- Period numbers and display order are unique only inside their owning workspace.
CREATE UNIQUE INDEX "time_slots_school_id_sort_order_key"
ON "time_slots"("school_id", "sort_order");

CREATE UNIQUE INDEX "time_slots_owner_id_sort_order_key"
ON "time_slots"("owner_id", "sort_order");
