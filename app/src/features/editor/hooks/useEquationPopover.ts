import { useEffect, useState } from "react";
import type { TEquationElement } from "platejs";
import { useEditorRef } from "platejs/react";

import { takePendingEquation } from "@/features/editor/equation-auto-open";

/**
 * Open state for an equation's input popover. It opens by itself on an equation
 * the user just inserted, and hands the caret back to the text when it closes.
 */
export const useEquationPopover = (element: TEquationElement) => {
  const editor = useEditorRef();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    // Deferred so the insert has finished placing its own selection first.
    const timer = setTimeout(() => {
      if (takePendingEquation(element.id)) setOpen(true);
    });
    return () => clearTimeout(timer);
  }, [element.id]);

  const onCloseAutoFocus = (event: Event) => {
    // The trigger can't take focus, so Radix's default would lose it.
    event.preventDefault();
    const active = document.activeElement;
    const movedElsewhere =
      active &&
      active !== document.body &&
      !active.matches("[role='dialog']") &&
      !(event.target instanceof Node && event.target.contains(active));
    if (movedElsewhere) return;

    const path = editor.api.findPath(element);
    if (!path) return;
    const point = editor.api.after(path) ?? editor.api.end(path);
    if (point) editor.tf.select(point);
    editor.tf.focus();
  };

  return { open, setOpen, onCloseAutoFocus };
};
