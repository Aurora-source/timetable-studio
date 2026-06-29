import { describe, expect, it } from "vitest";

import { queryClient } from "@/lib/query-client";

import { cacheReviewedScheduleRequest } from "./schedule-hooks";
import type { ScheduleRequestEntry } from "./schedule-types";

describe("schedule review cache", () => {
  it("replaces pending request details with the final review status", () => {
    const requestId = "11111111-1111-4111-8111-111111111111";
    const pendingRequest = {
      id: requestId,
      requestStatus: "Pending",
    } as ScheduleRequestEntry;
    const approvedRequest = {
      ...pendingRequest,
      requestStatus: "Approved",
    } satisfies ScheduleRequestEntry;

    queryClient.setQueryData(["schedule-request", requestId], pendingRequest);
    cacheReviewedScheduleRequest(approvedRequest);

    expect(
      queryClient.getQueryData<ScheduleRequestEntry>([
        "schedule-request",
        requestId,
      ])?.requestStatus,
    ).toBe("Approved");
  });
});
