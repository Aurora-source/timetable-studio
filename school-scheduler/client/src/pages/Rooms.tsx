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
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  useResourceMutations,
  useScheduleResources,
  useSchedules,
} from "@/features/schedules/schedule-hooks";
import { downloadTextFile } from "@/features/schedules/schedule-import-export";

export const RoomsPage = () => {
  const [roomType, setRoomType] = useState("");
  const [roomNumber, setRoomNumber] = useState("");
  const [building, setBuilding] = useState("");
  const [capacity, setCapacity] = useState("40");
  const [newRoomType, setNewRoomType] = useState("");
  const resources = useScheduleResources();
  const mutations = useResourceMutations();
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
  const roomTypes = [...new Set((resources.rooms.data ?? []).map((room) => room.roomType))].sort();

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
          {roomTypes.map((type) => (
            <option key={type} value={type}>
              {type}
            </option>
          ))}
        </Select>
      </section>

      <form
        className="grid gap-3 rounded-xl border border-border bg-surface p-4 md:grid-cols-[1fr_1fr_120px_1fr_auto]"
        onSubmit={(event) => {
          event.preventDefault();
          mutations.createRoom.mutate(
            {
              building,
              capacity: Number(capacity),
              roomNumber,
              roomType: newRoomType,
            },
            {
              onSuccess: () => {
                setBuilding("");
                setCapacity("40");
                setNewRoomType("");
                setRoomNumber("");
              },
            },
          );
        }}
      >
        <Input onChange={(event) => setRoomNumber(event.target.value)} placeholder="Room name" value={roomNumber} />
        <Input onChange={(event) => setBuilding(event.target.value)} placeholder="Building" value={building} />
        <Input onChange={(event) => setCapacity(event.target.value)} min={1} type="number" value={capacity} />
        <Input onChange={(event) => setNewRoomType(event.target.value)} placeholder="Room type" value={newRoomType} />
        <Button disabled={!roomNumber || !building || !newRoomType || mutations.createRoom.isPending} type="submit">
          Add
        </Button>
      </form>
      <div className="flex justify-end">
        <Button
          onClick={() =>
            downloadTextFile({
              content: ["Room,Building,Capacity,Type", ...(resources.rooms.data ?? []).map((room) => `${room.roomNumber},${room.building},${room.capacity},${room.roomType}`)].join("\n"),
              fileName: "rooms.csv",
              mimeType: "text/csv;charset=utf-8",
            })
          }
          type="button"
          variant="secondary"
        >
          Export CSV
        </Button>
      </div>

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
                <Button
                  className="mt-3"
                  onClick={() => mutations.deleteRoom.mutate(room.id)}
                  size="sm"
                  type="button"
                  variant="ghost"
                >
                  Delete room
                </Button>
              </CardContent>
            </Card>
          );
        })}
      </section>
    </div>
  );
};
