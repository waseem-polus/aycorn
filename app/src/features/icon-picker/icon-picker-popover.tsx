import { useState, type ReactNode } from "react";
import { Slot } from "@radix-ui/react-slot";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { useDrawerSubPages } from "@/features/drawer-pages/drawer-sub-page-context";
import { IconPickerDrawer } from "@/features/icon-picker/icon-picker-drawer";
import { IconPopoverBody } from "@/features/icon-picker/icon-picker-popover/icon-popover-body";
import { useIsMobile } from "@/hooks/useMobile";

type IconPickerPopoverProps = {
  /** Currently-selected icon, used to highlight the grid. Pass "" when none. */
  value: string;
  onSelect: (iconName: string) => void;
  /** The trigger element (rendered inside PopoverTrigger asChild). */
  trigger: ReactNode;
  /**
   * Optional control rendered to the right of the search input (e.g. a color
   * picker); in the drawer's header on a phone.
   */
  headerSlot?: ReactNode;
  align?: "start" | "center" | "end";
  side?: "top" | "bottom" | "left" | "right";
  /**
   * Optional controlled open state. Omit both to let the popover manage its own
   * — needed when something other than the trigger opens it (e.g. a "Change
   * icon" item in a dropdown menu).
   */
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
};

/**
 * The icon search + grid in a popover, with lazy icon loading and keyboard
 * navigation. Used standalone (bulk toolbar) and composed inside
 * IconColorPicker (single task type / stage editing). On a phone, or inside a
 * drawer, the same trigger opens an `IconPickerDrawer` instead.
 */
export function IconPickerPopover({
  value,
  onSelect,
  trigger,
  headerSlot,
  align = "start",
  side = "bottom",
  open: controlledOpen,
  onOpenChange,
}: IconPickerPopoverProps) {
  const [uncontrolledOpen, setUncontrolledOpen] = useState(false);
  const open = controlledOpen ?? uncontrolledOpen;
  const setOpen = onOpenChange ?? setUncontrolledOpen;
  const isMobile = useIsMobile();
  const inDrawer = useDrawerSubPages() !== null;

  if (isMobile || inDrawer) {
    return (
      <>
        <Slot
          aria-haspopup="dialog"
          aria-expanded={open}
          onClick={() => setOpen(true)}
        >
          {trigger}
        </Slot>
        <IconPickerDrawer
          open={open}
          onOpenChange={setOpen}
          value={value}
          onSelect={onSelect}
          headerSlot={headerSlot}
        />
      </>
    );
  }

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>{trigger}</PopoverTrigger>
      {/* Picking an icon must never reach an ancestor's onClick — the picker
          is used inside cards that navigate on click. */}
      <PopoverContent
        className="w-78 p-2"
        align={align}
        side={side}
        onClick={(e) => e.stopPropagation()}
        // The color popover in headerSlot portals outside this content and
        // autofocuses a swatch. Without this, that focus move reads as "focus
        // left the popover" and dismisses the grid — which is what happens
        // when this picker is opened from a dropdown menu item.
        onFocusOutside={(e) => e.preventDefault()}
      >
        <IconPopoverBody
          value={value}
          onSelect={(name) => {
            onSelect(name);
            setOpen(false);
          }}
          headerSlot={headerSlot}
        />
      </PopoverContent>
    </Popover>
  );
}
