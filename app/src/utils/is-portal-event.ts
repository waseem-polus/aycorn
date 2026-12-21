/**
 * Whether a React event reached this handler from a portalled child (a popover,
 * menu or drawer rendered inside the element), which bubbles through the React
 * tree though its target is elsewhere in the DOM. Click-to-open and draggable
 * rows ignore these. Prefer this to stopping propagation in the portalled
 * content: Radix closes its layers from document listeners that would then
 * never hear the event.
 */
export const isPortalEvent = (
  e: Pick<React.SyntheticEvent, "currentTarget" | "target">,
) => e.target instanceof Node && !e.currentTarget.contains(e.target);
