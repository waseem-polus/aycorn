import { useEffect } from "react";

const SHADOW_INPUT = ".slate-shadow-input";

const isShadowInput = (target: EventTarget | null) =>
  target instanceof Element && target.matches(SHADOW_INPUT);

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
      if (isShadowInput(event.target) || isShadowInput(event.relatedTarget)) {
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

/**
 * Whether the editor has its own use for an Escape pressed on `target`, so a
 * drawer around it shouldn't close: closing the link popover, cancelling the
 * slash menu, or selecting and deselecting blocks (desktop only, like the block
 * selection plugin).
 */
export const editorHandlesEscape = (
  target: EventTarget | null,
  { blockSelection }: { blockSelection: boolean },
) => {
  if (!(target instanceof Element)) return false;
  if (isShadowInput(target)) return true;
  if (target.closest("[data-slot='floating-link']")) return true;
  if (!target.closest("[data-slate-editor]")) return false;
  return blockSelection || target.matches("input[role='combobox']");
};
