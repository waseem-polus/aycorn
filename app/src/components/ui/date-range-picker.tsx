import { useState } from "react";
import { CalendarIcon, ClockIcon, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group";
import { Switch } from "@/components/ui/switch";
import { useDateFormat } from "@/hooks/useDateFormatter";
import type { DateRange } from "react-day-picker";
import { isSameDay } from "date-fns";
import {
  clearTimeFromISO,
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

type Draft = {
  from: string | null;
  to: string | null;
  hasFromTime: boolean;
  hasToTime: boolean;
};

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

  // Clearing is a single deliberate action from the trigger, so it commits now.
  const handleClear = (e: React.MouseEvent) => {
    e.stopPropagation();
    setDraft({ from: null, to: null, hasFromTime: false, hasToTime: false });
    onRangeChange(null, null, false, false);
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

  return (
    <Popover open={open} onOpenChange={handleOpenChange}>
      <PopoverTrigger asChild>
        <Button
          id={id}
          variant="outline"
          className="w-full justify-start font-normal"
        >
          <CalendarIcon className="size-4 shrink-0 text-muted-foreground" />
          {label ?? (
            <span className="text-muted-foreground">{placeholder}</span>
          )}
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
        <Calendar
          mode="range"
          className="p-0"
          selected={localRange}
          captionLayout="dropdown"
          onSelect={handleSelect}
        />

        {mode === "datetime" && (
          <>
            <InputGroup>
              <InputGroupAddon>
                <ClockIcon />
              </InputGroupAddon>
              <InputGroupInput
                className="w-full"
                type="time"
                disabled={!draft.hasFromTime}
                value={draft.hasFromTime ? getTimeFromISO(draft.from) : ""}
                onChange={(e) => handleTimeChange("from", e.target.value)}
              />
              <div className="flex items-center pr-2">
                <Switch
                  checked={draft.hasFromTime}
                  onCheckedChange={(checked) =>
                    setDraft((d) => ({
                      ...d,
                      from: checked ? d.from : clearTimeFromISO(d.from),
                      hasFromTime: checked,
                    }))
                  }
                  className="hover:cursor-pointer"
                />
              </div>
            </InputGroup>

            {draft.hasFromTime && (
              <InputGroup>
                <InputGroupAddon>
                  <ClockIcon />
                </InputGroupAddon>
                <InputGroupInput
                  className="w-full"
                  type="time"
                  disabled={!draft.hasToTime || !localRange?.to}
                  value={draft.hasToTime ? getTimeFromISO(draft.to) : ""}
                  onChange={(e) => handleTimeChange("to", e.target.value)}
                />
                <div className="flex items-center pr-2">
                  <Switch
                    checked={draft.hasToTime}
                    disabled={!localRange?.to}
                    onCheckedChange={(checked) =>
                      setDraft((d) => ({
                        ...d,
                        to: checked ? d.to : clearTimeFromISO(d.to),
                        hasToTime: checked,
                      }))
                    }
                    className="hover:cursor-pointer"
                  />
                </div>
              </InputGroup>
            )}
          </>
        )}
      </PopoverContent>
    </Popover>
  );
}
