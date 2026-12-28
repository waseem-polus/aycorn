import { createContext, useContext, useState, type ReactNode } from "react";

/**
 * The task under the pointer or keyboard focus on the month grid. A task that
 * runs over several weeks is several cards, and they all light up together.
 */
const MonthHighlightContext = createContext<{
  highlightedId: number | null;
  setHighlightedId: (id: number | null) => void;
}>({ highlightedId: null, setHighlightedId: () => {} });

export function MonthHighlightProvider({ children }: { children: ReactNode }) {
  const [highlightedId, setHighlightedId] = useState<number | null>(null);

  return (
    <MonthHighlightContext.Provider value={{ highlightedId, setHighlightedId }}>
      {children}
    </MonthHighlightContext.Provider>
  );
}

export const useMonthHighlight = () => useContext(MonthHighlightContext);
