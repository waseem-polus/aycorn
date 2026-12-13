import { ChevronLeftIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DrawerDescription, DrawerTitle } from "@/components/ui/drawer";
import { DRAWER_ICON_BUTTON } from "@/features/drawer-pages/drawer-sizes";

type Props = {
  title: React.ReactNode;
  /** Shown to screen readers only; drawers need a description. */
  description: string;
  /** Goes up one page. Omit on the drawer's first page. */
  onBack?: () => void;
  /** Buttons at the header's right edge: `DrawerHeaderButton`s, or a ghost Done. */
  actions?: React.ReactNode;
};

/**
 * The top bar of one page of a paged mobile drawer: Back, the page's title,
 * and its actions. A drawer swaps pages in place rather than opening side
 * flyouts, which don't fit on a phone.
 */
export function DrawerPageHeader({
  title,
  description,
  onBack,
  actions,
}: Props) {
  return (
    <div className="flex min-h-14 shrink-0 items-center gap-1 border-b px-2 py-1.5">
      {onBack ? (
        <Button
          variant="ghost"
          size="icon"
          className={DRAWER_ICON_BUTTON}
          aria-label="Back"
          onClick={onBack}
        >
          <ChevronLeftIcon />
        </Button>
      ) : (
        <span className="w-3" />
      )}
      <DrawerTitle className="min-w-0 flex-1 truncate text-base">
        {title}
      </DrawerTitle>
      <DrawerDescription className="sr-only">{description}</DrawerDescription>
      {/* Header actions are touch-sized whatever size the page passes. Icon
          actions use DrawerHeaderButton; text ones (Done) are ghost too. */}
      {actions && (
        <div className="flex shrink-0 items-center gap-0.5 *:min-h-11">
          {actions}
        </div>
      )}
    </div>
  );
}
