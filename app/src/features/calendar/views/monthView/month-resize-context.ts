import { createContext } from "react";
import type { MonthResize } from "@/features/calendar/views/monthView/use-month-resize";

export const MonthResizeContext = createContext<
  Pick<MonthResize, "resizing" | "startResize">
>({
  resizing: null,
  startResize: () => {},
});
