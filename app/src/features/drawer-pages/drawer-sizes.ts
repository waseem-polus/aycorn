/**
 * Touch sizes for mobile drawers — the mobile standard the rest of the app
 * should follow (see docs/mobile-design-standard.md).
 *
 * - Anything tappable is at least 44px tall (Apple's minimum touch target).
 * - Anything you type into is 48px tall, with 16px text so iOS doesn't zoom.
 */
export const DRAWER_ICON_BUTTON = "size-11";

/**
 * Applied once by `ExpandableDrawer`, so shared controls rendered inline in
 * a drawer page (the condition builder, the view name field, Layout's
 * toggles…) meet the touch sizes without each one knowing it's in a drawer.
 * Only raises minimums, so a drawer component's own larger size wins.
 * Popovers opened from a drawer are portalled outside it and keep their
 * desktop density.
 */
export const DRAWER_TOUCH_SIZING = [
  "**:data-[slot=button]:min-h-11 **:data-[slot=button]:min-w-11",
  // Buttons that open a popover or menu take the trigger's slot, not "button".
  "**:data-[slot=popover-trigger]:min-h-11 **:data-[slot=popover-trigger]:min-w-11",
  "**:data-[slot=dropdown-menu-trigger]:min-h-11 **:data-[slot=dropdown-menu-trigger]:min-w-11",
  "**:data-[slot=select-trigger]:min-h-11",
  // dnd-kit grips (every draggable's handle carries data-drag-handle).
  "**:data-drag-handle:min-h-11 **:data-drag-handle:min-w-8",
  "**:data-[slot=toggle]:min-h-11 **:data-[slot=toggle-group-item]:min-h-11",
  "**:data-[slot=input]:min-h-12 **:data-[slot=input]:text-base",
  "**:data-[slot=input-group]:min-h-12 **:data-[slot=input-group-control]:text-base",
  "**:data-[slot=textarea]:text-base",
].join(" ");

/**
 * For a row of page controls outside a drawer (the board toolbar) on a phone:
 * the same minimums. Matches every `button`, not a slot, because a tooltip or
 * drawer trigger replaces the button's own slot. Apply it only when
 * `useIsMobile()`, so desktop keeps its density.
 */
export const TOOLBAR_TOUCH_SIZING = [
  "[&_button]:min-h-11 [&_button]:min-w-11",
  "**:data-[slot=input-group]:min-h-12 **:data-[slot=input-group-control]:text-base",
].join(" ");

/**
 * For a dropdown menu's content (and sub-content) on a phone, where a menu
 * hasn't become a drawer yet: 44px rows with 16px text and icons. Apply it
 * only when `useIsMobile()`, so desktop menus keep their density.
 */
export const MENU_TOUCH_SIZING = [
  "min-w-56",
  "**:data-[slot=dropdown-menu-item]:min-h-11 **:data-[slot=dropdown-menu-item]:text-base",
  "**:data-[slot=dropdown-menu-sub-trigger]:min-h-11 **:data-[slot=dropdown-menu-sub-trigger]:text-base",
  "**:data-[slot=dropdown-menu-item]:gap-3 **:data-[slot=dropdown-menu-sub-trigger]:gap-3",
  "**:[svg]:size-5!",
].join(" ");
