import { useState } from "react";
import { arrayMove } from "@dnd-kit/sortable";
import { toast } from "sonner";
import type { Board } from "@/features/saved-filters/saved-filter-types";
import { MAX_SORT_RULES, viewSortOptions } from "@/features/views/view-sorts";
import type { BoardView, SortKey, SortRule } from "@/features/views/view-types";

/**
 * A view's sort rules being edited: a local copy (so a reorder stays put
 * while its save is in flight) re-seeded whenever the server's copy changes,
 * plus the edits every sort editor offers. Every change saves at once via
 * `onChange` — there's no Save button. Shared by the desktop `SortEditor`
 * and the mobile drawer's sort page.
 */
export function useSortRules(
  view: BoardView,
  board: Board,
  onChange: (rules: SortRule[]) => void,
) {
  const [rules, setRules] = useState(view.Sort);
  // Re-seed when the server's copy (or the view) changes — during render, not in an effect.
  const serverKey = `${view.ID}:${JSON.stringify(view.Sort)}`;
  const [seededKey, setSeededKey] = useState(serverKey);
  if (seededKey !== serverKey) {
    setSeededKey(serverKey);
    setRules(view.Sort);
  }

  const change = (next: SortRule[]) => {
    setRules(next);
    onChange(next);
  };

  const used = new Set(rules.map((r) => r.property));
  const unused = viewSortOptions(board).filter((key) => !used.has(key));

  return {
    rules,
    change,
    /** Properties no rule sorts by yet. */
    unused,
    canAdd: unused.length > 0 && rules.length < MAX_SORT_RULES,
    addRule: (property: SortKey) =>
      change([...rules, { property, direction: "asc" }]),
    updateRule: (index: number, next: SortRule) =>
      change(rules.map((r, i) => (i === index ? next : r))),
    removeRule: (index: number) => change(rules.filter((_, i) => i !== index)),
    /** Moves the rule sorting by `from` to where `to`'s is (a drag's drop). */
    moveRule: (from: SortKey, to: SortKey) => {
      const fromIndex = rules.findIndex((r) => r.property === from);
      const toIndex = rules.findIndex((r) => r.property === to);
      if (fromIndex < 0 || toIndex < 0) return;
      change(arrayMove(rules, fromIndex, toIndex));
    },
    /** Removes every rule, with Undo on the toast. */
    clearAll: () => {
      const snapshot = rules;
      change([]);
      toast("Sorts cleared.", {
        action: { label: "Undo", onClick: () => change(snapshot) },
      });
    },
  };
}
