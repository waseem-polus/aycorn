import { useEffect } from "react";

import { isBlockSelectionInput } from "@/features/editor/editor-escape";

/**
 * Lets block selection hold focus while the editor is inside a modal drawer.
 *
 * With blocks selected, Plate moves focus to a hidden input it renders on
 * `document.body`. That is outside the drawer, so Radix's focus trap would pull
 * focus straight back and drop the selection. The trap listens on `document`,
 * so stopping these events at `body` hides the hidden input's focus from it.
 */
export const useBlockSelectionFocusGuard = () => {
  useEffect(() => {
    const guard = (event: FocusEvent) => {
      if (
        isBlockSelectionInput(event.target) ||
        isBlockSelectionInput(event.relatedTarget)
      ) {
        event.stopPropagation();
      }
    };
    document.body.addEventListener("focusin", guard);
    document.body.addEventListener("focusout", guard);
    return () => {
      document.body.removeEventListener("focusin", guard);
      document.body.removeEventListener("focusout", guard);
    };
  }, []);
};
