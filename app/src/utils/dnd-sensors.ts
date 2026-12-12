import { PointerSensor } from "@dnd-kit/core";
import type { PointerEvent as ReactPointerEvent } from "react";

type PointerActivator = (typeof PointerSensor.activators)[number];

/**
 * A PointerSensor that ignores touch pointers unless the touch starts on a
 * `[data-drag-handle]`.
 *
 * Why: dnd-kit's PointerSensor handles touch too. When a scroll gesture starts
 * on a draggable card, the browser fires a few pointermoves before it takes
 * over the gesture and sends pointercancel. Those moves exceed the activation
 * distance, so a drag briefly starts: the card is held in place (and then
 * animates back) while the rest of the list scrolls past it.
 *
 * Handles are safe because they carry `touch-action: none`, so the browser
 * never scrolls from them. Surfaces with no handle should add a long-press
 * TouchSensor if they need touch drag.
 */
export class ScrollSafePointerSensor extends PointerSensor {
  static activators: PointerActivator[] = [
    {
      eventName: "onPointerDown",
      handler: (event: ReactPointerEvent, options) => {
        const { pointerType, target } = event.nativeEvent;
        const onHandle =
          target instanceof Element && target.closest("[data-drag-handle]");
        if (pointerType === "touch" && !onHandle) return false;
        return PointerSensor.activators[0].handler(event, options);
      },
    },
  ];
}
