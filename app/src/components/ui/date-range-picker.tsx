import { useState } from "react";
import { CalendarIcon, TrashIcon, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  DateRangeFields,
  type DateRangeDraft,
} from "@/components/ui/date-range-picker/date-range-fields";
import { DrawerHeaderButton } from "@/features/drawer-pages/drawer-header-button";
import { DrawerSubPage } from "@/features/drawer-pages/drawer-sub-page";
import { useDrawerSubPages } from "@/features/drawer-pages/drawer-sub-page-context";
import { useDateFormat } from "@/hooks/useDateFormatter";
import type { DateRange } from "react-day-picker";
import { isSameDay } from "date-fns";
import {
  getTimeFromISO,
  parseLocalDate,
  setTimeOnDate,
  toApiDate,
  toYMD,
} from "@/utils/date";

type Props = {
  /** Put on the trigger, so a label's htmlFor (or a command) can reach it. */
  id?: string;
  from?: string | null;
  to?: string | null;
  hasFromTime?: boolean;
  hasToTime?: boolean;
  mode?: "date" | "datetime";
  placeholder?: string;
  onRangeChange: (
    from: string | null,
    to: string | null,
    hasFromTime?: boolean,
    hasToTime?: boolean,
  ) => void;
};

type Draft = DateRangeDraft;

export function DateRangePicker({
  id,
  from,
  to,
  hasFromTime = false,
  hasToTime = false,
  mode = "date",
  placeholder = "Select a date range",
  onRangeChange,
}: Props) {
  const [open, setOpen] = useState(false);
  // Inside a phone drawer the picker opens as a page over it.
  const inDrawer = useDrawerSubPages() !== null;
  const { toFormatted, toFormattedTime } = useDateFormat();

  // Edits made while the popover is open go into a draft and are committed
  // once, on close — so picking a range (two clicks) or nudging times doesn't
  // fire a save (and an activity event) per intermediate value.
  const [draft, setDraft] = useState<Draft>({
    from: from ?? null,
    to: to ?? null,
    hasFromTime,
    hasToTime,
  });

  // Follow outside changes (including the committed value coming back),
  // adjusting state during render rather than in an effect. Not keyed on
  // `open`, so closing doesn't briefly snap the label back to the old value
  // while a server-confirmed save (bulk toolbars) is in flight.
  const propsKey = `${from}|${to}|${hasFromTime}|${hasToTime}`;
  const [syncedKey, setSyncedKey] = useState(propsKey);
  if (propsKey !== syncedKey) {
    setSyncedKey(propsKey);
    setDraft({ from: from ?? null, to: to ?? null, hasFromTime, hasToTime });
  }

  const handleOpenChange = (next: boolean) => {
    setOpen(next);
    if (next) return;
    const changed =
      draft.from !== (from ?? null) ||
      draft.to !== (to ?? null) ||
      draft.hasFromTime !== hasFromTime ||
      draft.hasToTime !== hasToTime;
    if (changed) {
      onRangeChange(draft.from, draft.to, draft.hasFromTime, draft.hasToTime);
    }
  };

  const fromDate = draft.from ? parseLocalDate(draft.from) : undefined;
  const toDate = draft.to ? parseLocalDate(draft.to) : undefined;
  const localRange: DateRange | undefined =
    fromDate || toDate ? { from: fromDate, to: toDate } : undefined;

  const update = (patch: Partial<Draft>) =>
    setDraft((d) => ({ ...d, ...patch }));

  const handleSelect = (selected: DateRange | undefined) => {
    if (mode === "date") {
      update({
        from: selected?.from ? toYMD(selected.from) : null,
        to: selected?.to ? toYMD(selected.to) : null,
      });
      return;
    }

    // datetime mode: preserve existing times when switching dates
    setDraft((d) => ({
      ...d,
      from: selected?.from
        ? setTimeOnDate(toApiDate(selected.from), getTimeFromISO(d.from))
        : null,
      to: selected?.to
        ? setTimeOnDate(toApiDate(selected.to), getTimeFromISO(d.to))
        : null,
      hasToTime: selected?.to ? d.hasToTime : false,
    }));
  };

  const handleTimeChange = (type: "from" | "to", time: string) => {
    setDraft((d) =>
      type === "from"
        ? { ...d, from: setTimeOnDate(d.from, time) }
        : { ...d, to: setTimeOnDate(d.to, time) },
    );
  };

  // Clearing is a single deliberate action, so it commits now.
  const clear = () => {
    setDraft({ from: null, to: null, hasFromTime: false, hasToTime: false });
    onRangeChange(null, null, false, false);
  };

  const handleClear = (e: React.MouseEvent) => {
    e.stopPropagation();
    clear();
  };

  const label = (() => {
    if (!localRange?.from) return null;
    const hasDifferentEnd =
      localRange.to && !isSameDay(localRange.from, localRange.to);

    const fromLabel =
      mode === "datetime" && draft.hasFromTime && draft.from
        ? `${toFormatted(localRange.from)} ${toFormattedTime(draft.from)}`
        : toFormatted(localRange.from);

    const toLabel = hasDifferentEnd
      ? mode === "datetime" && draft.hasToTime && draft.to
        ? `${toFormatted(localRange.to!)} ${toFormattedTime(draft.to)}`
        : toFormatted(localRange.to!)
      : null;

    return (
      <span className="font-normal text-foreground truncate min-w-0">
        {fromLabel}
        {toLabel && ` → ${toLabel}`}
      </span>
    );
  })();

  const triggerContent = (
    <>
      <CalendarIcon className="size-4 shrink-0 text-muted-foreground" />
      {label ?? <span className="text-muted-foreground">{placeholder}</span>}
    </>
  );

  if (inDrawer) {
    const hasDate = !!(localRange?.from || localRange?.to);
    // Back and Done both close, which commits the draft (as closing the popover does).
    return (
      <>
        <Button
          id={id}
          variant="outline"
          aria-haspopup="dialog"
          aria-expanded={open}
          className="w-full justify-start font-normal"
          onClick={() => setOpen(true)}
        >
          {triggerContent}
        </Button>
        <DrawerSubPage
          open={open}
          onOpenChange={handleOpenChange}
          title="Date"
          description="Pick a date or a range, and optionally times."
          actions={
            <>
              <DrawerHeaderButton
                label="Clear date"
                icon={<TrashIcon />}
                disabled={!hasDate}
                onClick={clear}
              />
              <Button
                variant="ghost"
                size="sm"
                className="px-3.5"
                onClick={() => handleOpenChange(false)}
              >
                Done
              </Button>
            </>
          }
        >
          <div className="min-h-0 flex-1 overflow-y-auto p-4" data-vaul-no-drag>
            <DateRangeFields
              large
              draft={draft}
              range={localRange}
              mode={mode}
              onSelect={handleSelect}
              onTimeChange={handleTimeChange}
              setDraft={setDraft}
            />
          </div>
        </DrawerSubPage>
      </>
    );
  }

  return (
    <Popover open={open} onOpenChange={handleOpenChange}>
      <PopoverTrigger asChild>
        <Button
          id={id}
          variant="outline"
          className="w-full justify-start font-normal"
        >
          {triggerContent}
          {(localRange?.from || localRange?.to) && (
            <span
              role="button"
              aria-label="Clear date range"
              className="ml-auto rounded-full p-0.5 hover:bg-muted-foreground/20 text-muted-foreground"
              onClick={handleClear}
            >
              <X className="size-3.5" />
            </span>
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent
        className="flex flex-col w-auto overflow-hidden p-2 gap-3"
        align="start"
        data-vaul-no-drag
      >
        <DateRangeFields
          draft={draft}
          range={localRange}
          mode={mode}
          onSelect={handleSelect}
          onTimeChange={handleTimeChange}
          setDraft={setDraft}
        />
      </PopoverContent>
    </Popover>
  );
}
