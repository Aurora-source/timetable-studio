import { describe, expect, it, vi } from "vitest";

import { openPrintableTimetable } from "./schedule-import-export";

describe("print timetable", () => {
  it("writes timetable HTML before opening the print dialog", () => {
    const calls: string[] = [];
    const printWindow = {
      document: {
        close: vi.fn(() => calls.push("close")),
        open: vi.fn(() => calls.push("open")),
        write: vi.fn(() => calls.push("write")),
      },
      focus: vi.fn(() => calls.push("focus")),
      print: vi.fn(() => calls.push("print")),
    };

    expect(
      openPrintableTimetable("<html><body>Timetable</body></html>", () => printWindow),
    ).toBe(true);
    expect(calls).toEqual(["open", "write", "close", "focus", "print"]);
    expect(printWindow.document.write).toHaveBeenCalledWith(
      "<html><body>Timetable</body></html>",
    );
  });

  it("returns false when the browser blocks the print window", () => {
    expect(openPrintableTimetable("<html></html>", () => null)).toBe(false);
  });
});
