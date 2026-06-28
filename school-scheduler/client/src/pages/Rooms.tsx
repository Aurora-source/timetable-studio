import { DoorOpen } from "lucide-react";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Select } from "@/components/ui/select";
import { useMemo, useState } from "react";
import { useScheduleResources, useSchedules } from "@/features/schedules/schedule-hooks";

export const RoomsPage = () => {
  const [roomType, setRoomType] = useState("");
  const resources = useScheduleResources();
  const schedules = useSchedules({ status: "Published" });
  const today = new Date().toLocaleDateString("en-US", { weekday: "long" });
  const rooms = useMemo(
    () =>
      (resources.rooms.data ?? []).filter((room) =>
        roomType ? room.roomType === roomType : true,
      ),
    [resources.rooms.data, roomType],
  );
  const todaySchedules = schedules.data?.filter((schedule) => schedule.dayOfWeek === today) ?? [];

  return (
    <div className="space-y-6">
      <section className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-2">
          <h1 className="text-2xl font-semibold tracking-normal">Classroom Availability</h1>
          <p className="max-w-2xl text-sm leading-6 text-muted-foreground">
            Occupied rooms, available rooms, current class, and next available status.
          </p>
        </div>
        <Select
          aria-label="Room type"
          className="sm:w-56"
          onChange={(event) => setRoomType(event.target.value)}
          value={roomType}
        >
          <option value="">All room types</option>
          <option value="Classroom">Classroom</option>
          <option value="ComputerLab">Computer Lab</option>
          <option value="PhysicsLab">Physics Lab</option>
          <option value="Library">Library</option>
          <option value="SeminarHall">Seminar Hall</option>
        </Select>
      </section>

      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {rooms.map((room) => {
          const roomSchedules = todaySchedules.filter((schedule) => schedule.roomId === room.id);
          const current = roomSchedules[0];

          return (
            <Card key={room.id}>
              <CardHeader>
                <div className="flex items-center gap-3">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-border bg-muted">
                    <DoorOpen aria-hidden="true" size={18} />
                  </span>
                  <div>
                    <CardTitle>{room.roomNumber}</CardTitle>
                    <CardDescription>{room.building} · {room.roomType}</CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="rounded-xl border border-border bg-background p-4">
                  <p className="text-sm font-medium">{current ? "Occupied" : "Available"}</p>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {current ? `${current.subject.name} · ${current.class.name}` : "No class scheduled today"}
                  </p>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </section>
    </div>
  );
};
