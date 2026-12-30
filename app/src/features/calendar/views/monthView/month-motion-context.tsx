import { createContext } from "react";
import type { MonthMotion } from "@/features/calendar/views/monthView/use-month-motion";

export const MonthMotionContext = createContext<MonthMotion>({
  layoutKey: "",
  known: new Set(),
  arrived: new Set(),
});
