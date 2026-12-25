/** The hidden input Plate focuses on `document.body` while blocks are selected. */
export const isBlockSelectionInput = (target: EventTarget | null) =>
  target instanceof Element && target.matches(".slate-shadow-input");

let nextEscapePasses = false;

const holdEscapeAgain = (event: Event) => {
  if (event instanceof KeyboardEvent && event.key === "Escape") return;
  nextEscapePasses = false;
  window.removeEventListener("keydown", holdEscapeAgain, true);
  window.removeEventListener("pointerdown", holdEscapeAgain, true);
};

/**
 * Lets the next Escape close a drawer around the editor. Called when Escape
 * deselects blocks and the caret returns to the text: otherwise the next Escape
 * would select the block again, and Escape could never leave the drawer. Any
 * other key or a click hands Escape back to the editor.
 */
export const letNextEscapePass = () => {
  nextEscapePasses = true;
  window.addEventListener("keydown", holdEscapeAgain, true);
  window.addEventListener("pointerdown", holdEscapeAgain, true);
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
  if (isBlockSelectionInput(target)) return true;
  if (target.closest("[data-slot='floating-link']")) return true;
  if (!target.closest("[data-slate-editor]")) return false;
  if (target.matches("input[role='combobox']")) return true;
  return blockSelection && !nextEscapePasses;
};
