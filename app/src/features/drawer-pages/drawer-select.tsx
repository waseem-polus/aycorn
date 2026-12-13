import { useState } from "react";
import { ChevronRightIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import type {
  MultiSelectOption,
  MultiSelectOptionGroup,
} from "@/components/ui/multi-select-combobox";
import { DrawerOptionList } from "@/features/drawer-pages/drawer-option-list";
import { DrawerSubPage } from "@/features/drawer-pages/drawer-sub-page";
import { cn } from "@/lib/utils";

type Props = {
  /** The page's title, e.g. "Property". */
  title: string;
  description: string;
  options?: MultiSelectOption[];
  groups?: MultiSelectOptionGroup[];
  selected: (string | number)[];
  onSelect: (key: string | number) => void;
  /** `single` picks and goes back; `multiple` toggles and stays until Done. */
  mode?: "single" | "multiple";
  searchable?: boolean;
  searchPlaceholder?: string;
  /** Controlled open state; leave out to let the select manage it. */
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** The trigger's content — usually the current value. */
  children: React.ReactNode;
  /** Names the trigger for screen readers. */
  "aria-label": string;
  /** The trigger's id, e.g. for a `<label htmlFor>` or a command that focuses it. */
  id?: string;
  /** See `DrawerOptionList`'s `onCreate`. Creating also closes a single select. */
  onCreate?: (name: string) => void;
  disabled?: boolean;
  className?: string;
};

/**
 * The mobile `Select`/combobox: a trigger showing the current value that
 * opens a `DrawerOptionList` as a page over the drawer. Use it inside an
 * `ExpandableDrawer` wherever desktop uses a popover select or a toggle
 * group — it takes one row's height whatever the number of choices.
 */
export function DrawerSelect({
  title,
  description,
  options,
  groups,
  selected,
  onSelect,
  mode = "single",
  searchable = true,
  searchPlaceholder,
  open: openProp,
  onOpenChange,
  children,
  "aria-label": ariaLabel,
  id,
  onCreate,
  disabled,
  className,
}: Props) {
  const [openState, setOpenState] = useState(false);
  const open = openProp ?? openState;
  const setOpen = (next: boolean) => {
    setOpenState(next);
    onOpenChange?.(next);
  };

  return (
    <>
      <Button
        id={id}
        variant="outline"
        role="combobox"
        aria-expanded={open}
        aria-label={ariaLabel}
        disabled={disabled}
        className={cn("min-w-0 justify-between gap-2 font-normal", className)}
        onClick={() => setOpen(true)}
      >
        <span className="flex min-w-0 items-center gap-2">{children}</span>
        <ChevronRightIcon className="size-4 shrink-0 opacity-50" />
      </Button>
      <DrawerSubPage
        open={open}
        onOpenChange={setOpen}
        title={title}
        description={description}
        actions={
          mode === "multiple" && (
            <Button
              variant="ghost"
              size="sm"
              className="px-3.5"
              onClick={() => setOpen(false)}
            >
              Done
            </Button>
          )
        }
      >
        <DrawerOptionList
          label={title}
          options={options}
          groups={groups}
          selected={selected}
          mode={mode}
          searchable={searchable}
          searchPlaceholder={searchPlaceholder}
          onCreate={
            onCreate &&
            ((name) => {
              if (mode === "single") setOpen(false);
              onCreate(name);
            })
          }
          onSelect={(key) => {
            // Close first, so a select that opens the next one (property, then
            // operator) isn't closed again after it.
            if (mode === "single") setOpen(false);
            onSelect(key);
          }}
        />
      </DrawerSubPage>
    </>
  );
}
