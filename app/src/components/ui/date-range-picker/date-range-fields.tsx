import { ClockIcon } from "lucide-react";
import type { DateRange } from "react-day-picker";
import { Calendar } from "@/components/ui/calendar";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group";
import { Switch } from "@/components/ui/switch";
import { cn } from "@/lib/utils";
import { clearTimeFromISO, getTimeFromISO } from "@/utils/date";

export type DateRangeDraft = {
  from: string | null;
  to: string | null;
  hasFromTime: boolean;
  hasToTime: boolean;
};

/**
 * The phone drawer's calendar: seven day cells span the page (up to 56px
 * each, so a tablet doesn't get giant days), and the month and year
 * dropdowns and the ‹ › buttons grow to match.
 */
const LARGE_CALENDAR = cn(
  // The root is w-fit; full width (up to 7 × 56px) lets the day columns
  // stretch past the drawer's 44px touch minimum.
  "mx-auto w-full! max-w-98 bg-transparent text-base",
  "[--cell-size:min(--spacing(14),calc(100cqw/7))]",
  String.raw`**:[.rdp-day\_button]:text-base`,
  // An explicit height: left to the square aspect ratio, Safari sizes the
  // grid from the 44px touch minimum and the fields below overlap it.
  String.raw`**:[.rdp-day\_button]:h-(--cell-size)`,
  String.raw`**:[.rdp-dropdowns]:gap-2`,
  String.raw`**:[.rdp-caption\_label]:h-11 **:[.rdp-caption\_label]:px-3 **:[.rdp-caption\_label]:text-base`,
  String.raw`**:[.rdp-caption\_label>svg]:size-4`,
  String.raw`**:[.rdp-button\_previous>svg]:size-5 **:[.rdp-button\_next>svg]:size-5`,
);

type Props = {
  draft: DateRangeDraft;
  range: DateRange | undefined;
  mode: "date" | "datetime";
  onSelect: (selected: DateRange | undefined) => void;
  onTimeChange: (type: "from" | "to", time: string) => void;
  setDraft: React.Dispatch<React.SetStateAction<DateRangeDraft>>;
  /** Touch-sized day cells, for the phone drawer page. */
  large?: boolean;
  className?: string;
};

/**
 * The range picker's body — the calendar, then (in `datetime` mode) a start
 * and end time, each switched on separately. Shared by the desktop popover
 * and the phone drawer page.
 */
export function DateRangeFields({
  draft,
  range,
  mode,
  onSelect,
  onTimeChange,
  setDraft,
  large,
  className,
}: Props) {
  return (
    <div className={cn("flex flex-col gap-3", className)}>
      {/* A container, so the drawer's calendar can size its cells to the page. */}
      <div className={cn(large && "@container")}>
        <Calendar
          mode="range"
          className={cn("p-0", large && LARGE_CALENDAR)}
          selected={range}
          defaultMonth={range?.from}
          captionLayout="dropdown"
          onSelect={onSelect}
        />
      </div>

      {mode === "datetime" && (
        <>
          <InputGroup>
            <InputGroupAddon>
              <ClockIcon />
            </InputGroupAddon>
            <InputGroupInput
              className="w-full"
              type="time"
              aria-label="Start time"
              disabled={!draft.hasFromTime}
              value={draft.hasFromTime ? getTimeFromISO(draft.from) : ""}
              onChange={(e) => onTimeChange("from", e.target.value)}
            />
            <div className="flex items-center pr-2">
              <Switch
                aria-label="Set a start time"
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
                aria-label="End time"
                disabled={!draft.hasToTime || !range?.to}
                value={draft.hasToTime ? getTimeFromISO(draft.to) : ""}
                onChange={(e) => onTimeChange("to", e.target.value)}
              />
              <div className="flex items-center pr-2">
                <Switch
                  aria-label="Set an end time"
                  checked={draft.hasToTime}
                  disabled={!range?.to}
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
    </div>
  );
}
