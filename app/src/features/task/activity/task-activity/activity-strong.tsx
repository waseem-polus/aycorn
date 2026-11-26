import type { ReactNode } from "react";

/** Emphasizes the value in an activity sentence ("Moved to **Closed**"). */
export function ActivityStrong({ children }: { children: ReactNode }) {
  return <span className="font-medium text-foreground">{children}</span>;
}
