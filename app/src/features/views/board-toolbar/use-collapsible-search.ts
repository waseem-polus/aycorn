import { useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";

/**
 * Long enough for the tap that blurred the field to finish: collapsing at once
 * moves the content under the finger, and the tap lands on something else.
 */
const COLLAPSE_DELAY_MS = 150;

/**
 * The phone's search field, folded behind a button. It's shown while it has a
 * term, so a search narrowing the list is never hidden.
 */
export function useCollapsibleSearch(
  value: string,
  onChange: (value: string) => void,
) {
  const [opened, setOpened] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const collapseTimer = useRef<number | undefined>(undefined);

  const cancelCollapse = () => window.clearTimeout(collapseTimer.current);

  useEffect(() => cancelCollapse, []);

  const open = () => {
    cancelCollapse();
    // Mounted and focused within the tap, or iOS won't show the keyboard.
    flushSync(() => setOpened(true));
    inputRef.current?.focus();
  };

  const close = () => {
    cancelCollapse();
    // Drops the keyboard now, not when the field has finished sliding away.
    inputRef.current?.blur();
    onChange("");
    setOpened(false);
  };

  // With a term left in the field it stays shown regardless.
  const collapseSoon = () => {
    cancelCollapse();
    collapseTimer.current = window.setTimeout(
      () => setOpened(false),
      COLLAPSE_DELAY_MS,
    );
  };

  return {
    shown: opened || value !== "",
    inputRef,
    open,
    close,
    /** For the field's `onFocus` and `onBlur`. */
    cancelCollapse,
    collapseSoon,
  };
}
