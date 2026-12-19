import type { MouseEvent, ReactNode } from "react";
import { DrawerPageHeader } from "@/features/drawer-pages/drawer-page-header";
import { DrawerSubPage } from "@/features/drawer-pages/drawer-sub-page";
import { useDrawerSubPages } from "@/features/drawer-pages/drawer-sub-page-context";
import { ExpandableDrawer } from "@/features/drawer-pages/expandable-drawer";
import { IconDrawerBody } from "@/features/icon-picker/icon-picker-drawer/icon-drawer-body";

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  value: string;
  onSelect: (iconName: string) => void;
  /** A control for the header's right edge, e.g. a `ColorPicker`. */
  headerSlot?: ReactNode;
};

const TITLE = "Icon";
const DESCRIPTION = "Search for an icon and pick one.";

/**
 * The icon picker on a phone: its own bottom drawer, or a page over the
 * drawer it's opened from (a view's settings). Picking an icon closes it.
 */
export function IconPickerDrawer({
  open,
  onOpenChange,
  value,
  onSelect,
  headerSlot,
}: Props) {
  const inDrawer = useDrawerSubPages() !== null;

  const body = (
    <IconDrawerBody
      value={value}
      onSelect={(name) => {
        onOpenChange(false);
        onSelect(name);
      }}
    />
  );

  if (inDrawer) {
    return (
      <DrawerSubPage
        open={open}
        onOpenChange={onOpenChange}
        title={TITLE}
        description={DESCRIPTION}
        actions={headerSlot}
      >
        {body}
      </DrawerSubPage>
    );
  }

  // Clicks bubble through the React tree even from a portal, and the picker is
  // used inside cards that navigate on click. Stopping them also hides a tap
  // on the backdrop from the drawer's own outside-tap check, so close here.
  const containClick = (e: MouseEvent) => {
    e.stopPropagation();
    if ((e.target as Element).closest('[data-slot="drawer-overlay"]')) {
      onOpenChange(false);
    }
  };

  return (
    <div className="contents" onClick={containClick}>
      <ExpandableDrawer open={open} onOpenChange={onOpenChange}>
        <DrawerPageHeader
          title={TITLE}
          description={DESCRIPTION}
          actions={headerSlot}
        />
        {body}
      </ExpandableDrawer>
    </div>
  );
}
