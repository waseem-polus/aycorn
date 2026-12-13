import { useRef, useState } from "react";
import { useHotkeys } from "@tanstack/react-hotkeys";
import { PlusIcon, SearchIcon } from "lucide-react";
import type {
  MultiSelectOption,
  MultiSelectOptionGroup,
} from "@/components/ui/multi-select-combobox";
import { Separator } from "@/components/ui/separator";
import { DrawerOptionRow } from "@/features/drawer-pages/drawer-option-row";
import { cn } from "@/lib/utils";

type Props = {
  options?: MultiSelectOption[];
  /** Instead of `options`: options under headings (an unlabelled group gets a separator). */
  groups?: MultiSelectOptionGroup[];
  selected: (string | number)[];
  /** Called with the tapped option. Whether that toggles it or picks and leaves is the caller's call. */
  onSelect: (key: string | number) => void;
  /** `single`: a check on the chosen row. `multiple`: a checkbox on every row. */
  mode?: "single" | "multiple";
  /** Off for short, fixed lists. */
  searchable?: boolean;
  searchPlaceholder?: string;
  /** Shown when there's nothing to pick at all (not when a search matches nothing). */
  emptyMessage?: string;
  /** Labels the list for screen readers. */
  label: string;
  /**
   * Offers "Create "<search>"" under the matches when the search names no
   * option exactly — e.g. a new checklist, picked as it's made.
   */
  onCreate?: (name: string) => void;
  className?: string;
};

/** Moves focus `delta` rows from the focused one, wrapping into the search field above the first. */
const moveFocus = (list: HTMLElement | null, delta: 1 | -1) => {
  if (!list) return;
  const rows = [...list.querySelectorAll<HTMLElement>("[data-drawer-option]")];
  const index = rows.indexOf(document.activeElement as HTMLElement);
  const next = index + delta;
  if (next < 0) list.querySelector<HTMLInputElement>("input")?.focus();
  else rows[Math.min(next, rows.length - 1)]?.focus();
};

/**
 * The mobile counterpart of `OptionCommandList`: a searchable, optionally
 * grouped list of touch-sized options filling a drawer page, for picking
 * one or several. The caller owns the page and its header, and decides
 * whether selecting toggles (multiple) or picks and goes back (single).
 *
 * Search filters by label and sublabel as you type; it isn't focused on
 * open, so a phone's keyboard doesn't cover the list. Keyboard: ↓ / ↑ move
 * between the search field and rows, Enter in the field picks the only (or
 * first) match.
 */
export function DrawerOptionList({
  options,
  groups,
  selected,
  onSelect,
  mode = "single",
  searchable = true,
  searchPlaceholder = "Search…",
  emptyMessage = "Nothing to pick.",
  label,
  onCreate,
  className,
}: Props) {
  const [query, setQuery] = useState("");
  const rootRef = useRef<HTMLDivElement>(null);
  const ql = query.trim().toLowerCase();

  const matches = (o: MultiSelectOption) =>
    !ql ||
    o.label.toLowerCase().includes(ql) ||
    (o.sublabel ?? "").toLowerCase().includes(ql);

  const allGroups = groups ?? [{ label: "", options: options ?? [] }];
  const shownGroups = allGroups
    .map((g) => ({ ...g, options: g.options.filter(matches) }))
    .filter((g) => g.options.length > 0);
  const total = allGroups.reduce((n, g) => n + g.options.length, 0);
  const canCreate =
    !!onCreate &&
    ql !== "" &&
    !allGroups.some((g) => g.options.some((o) => o.label.toLowerCase() === ql));

  const create = () => {
    const name = query.trim();
    setQuery("");
    onCreate?.(name);
  };

  useHotkeys(
    [
      { hotkey: "ArrowDown", callback: () => moveFocus(rootRef.current, 1) },
      { hotkey: "ArrowUp", callback: () => moveFocus(rootRef.current, -1) },
    ],
    { target: rootRef, ignoreInputs: false, preventDefault: true },
  );

  /**
   * A single pick clears the search, so a page that stays open after it
   * shows everything again (e.g. Group by's granularity). A multi pick keeps
   * it, for ticking several matches.
   */
  const select = (key: string | number) => {
    if (mode === "single") setQuery("");
    onSelect(key);
  };

  const pickFirstMatch = () => {
    const first = shownGroups[0]?.options[0];
    if (first) select(first.key);
    else if (canCreate) create();
  };

  return (
    <div
      ref={rootRef}
      className={cn("flex min-h-0 flex-1 flex-col", className)}
    >
      {searchable && (total > 0 || onCreate) && (
        <div className="shrink-0 px-3 pt-3 pb-1">
          <label className="flex h-12 items-center gap-2.5 rounded-lg border border-input bg-muted/40 px-3.5 text-muted-foreground focus-within:border-ring focus-within:ring-[3px] focus-within:ring-ring/50">
            <SearchIcon className="size-5 shrink-0" />
            <input
              type="search"
              value={query}
              placeholder={searchPlaceholder}
              aria-label={searchPlaceholder}
              enterKeyHint="go"
              className="h-full min-w-0 flex-1 bg-transparent text-base text-foreground outline-none placeholder:text-muted-foreground md:text-sm"
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => {
                // Typing must not reach app shortcuts; ↓ / ↑ go on to the
                // list's own, Escape to the drawer (back a page).
                if (!["ArrowDown", "ArrowUp", "Escape"].includes(e.key)) {
                  e.stopPropagation();
                }
                if (e.key === "Enter") {
                  e.preventDefault();
                  pickFirstMatch();
                }
              }}
            />
          </label>
        </div>
      )}

      <div className="min-h-0 flex-1 overflow-y-auto p-2" data-vaul-no-drag>
        {total === 0 && !canCreate ? (
          <div className="m-2 rounded-md border border-dashed px-3 py-6 text-center text-sm text-muted-foreground">
            {emptyMessage}
          </div>
        ) : shownGroups.length === 0 ? (
          !canCreate && (
            <div className="py-6 text-center text-sm text-muted-foreground">
              No matches.
            </div>
          )
        ) : (
          <div
            role="listbox"
            aria-label={label}
            aria-multiselectable={mode === "multiple" || undefined}
            className="flex flex-col gap-0.5"
          >
            {shownGroups.map((group, i) => (
              <div
                key={group.label || i}
                role="group"
                aria-label={group.label || undefined}
              >
                {group.label ? (
                  <div className="px-3 pt-3 pb-1 text-xs font-medium text-muted-foreground">
                    {group.label}
                  </div>
                ) : (
                  i > 0 && <Separator className="my-1" />
                )}
                <div className="flex flex-col gap-0.5">
                  {group.options.map((o) => (
                    <DrawerOptionRow
                      key={o.key}
                      role="option"
                      selected={selected.includes(o.key)}
                      indicator={mode === "multiple" ? "checkbox" : "check"}
                      icon={o.lead}
                      description={o.description}
                      sublabel={o.sublabel}
                      onClick={() => select(o.key)}
                    >
                      {o.label}
                    </DrawerOptionRow>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
        {canCreate && (
          <DrawerOptionRow
            selected={false}
            icon={<PlusIcon />}
            onClick={create}
          >
            Create <span className="font-medium">"{query.trim()}"</span>
          </DrawerOptionRow>
        )}
      </div>
    </div>
  );
}
