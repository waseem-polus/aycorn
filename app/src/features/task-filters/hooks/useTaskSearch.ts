import { useHistoryEntryState } from "@/features/navigation/useHistoryEntryState";

/**
 * A board's search term. Deliberately not persisted: a term left over from a
 * previous session looks like missing data ("only 1-2 tasks") when the page is
 * reopened, so it resets whenever the board is opened anew. It only survives
 * going Back to the board, e.g. from a task opened on its own page.
 */
export function useTaskSearch() {
  const [search, setSearch] = useHistoryEntryState("search", () => "");
  return { search, setSearch };
}
