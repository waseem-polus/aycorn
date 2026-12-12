import { useRef, type RefObject } from "react";
import type { PlateEditor } from "platejs/react";

const focusableSelector = [
  "input:not([disabled])",
  "textarea:not([disabled])",
  "select:not([disabled])",
  "button:not([disabled])",
  "a[href]",
  '[contenteditable="true"]',
  '[tabindex]:not([tabindex="-1"])',
].join(",");

/**
 * Moves keyboard focus into the side panel's open tab, and back to where it
 * came from when the panel closes. `contentRef` goes on the element that holds
 * the tab bodies (not the rail, which stays visible when collapsed).
 */
export const useTaskPanelFocus = (editorRef: RefObject<PlateEditor | null>) => {
  const contentRef = useRef<HTMLDivElement | null>(null);
  const returnTo = useRef<HTMLElement | null>(null);

  const focusInPanel = () =>
    !!contentRef.current?.contains(document.activeElement);

  /** Focuses the first control of the active tab once it's rendered. */
  const focusActiveTab = () => {
    const active = document.activeElement;
    if (
      active instanceof HTMLElement &&
      active !== document.body &&
      !focusInPanel()
    ) {
      returnTo.current = active;
    }

    // Retry for a few frames while the panel opens (it's inert while
    // collapsed) or the mobile sheet mounts.
    let frames = 0;
    const tryFocus = () => {
      const panel = contentRef.current?.querySelector<HTMLElement>(
        '[role="tabpanel"][data-state="active"]',
      );
      const target =
        panel?.querySelector<HTMLElement>(focusableSelector) ?? panel;
      target?.focus();
      if (document.activeElement !== target && frames++ < 20) {
        requestAnimationFrame(tryFocus);
      }
    };
    requestAnimationFrame(tryFocus);
  };

  /**
   * Call before the panel closes. If focus is inside it, hands focus back to
   * where it was before the panel took it, else to the task body.
   */
  const releaseFocus = () => {
    if (!focusInPanel()) return;
    const previous = returnTo.current;
    returnTo.current = null;
    // Plate restores the caret only through its own focus.
    if (previous?.isConnected && !previous.closest("[data-slate-editor]")) {
      previous.focus();
    } else {
      editorRef.current?.tf.focus();
    }
  };

  return { contentRef, focusActiveTab, releaseFocus };
};
