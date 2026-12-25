import { useEffect, useRef } from "react";
import { BlockSelectionPlugin } from "@platejs/selection/react";
import { PathApi } from "platejs";
import { type PlateEditor, usePluginOption } from "platejs/react";

import { isBlockSelectionInput } from "@/features/editor/editor-escape";

/** Nothing the user could be typing in: the page, or a drawer's own container. */
const isFocusLost = () => {
  const active = document.activeElement;
  return (
    !active ||
    active === document.body ||
    active.matches("[role='dialog']") ||
    isBlockSelectionInput(active)
  );
};

/**
 * Puts the caret back in the text once block selection ends: at the end of the
 * first selected block, or where it was if it's been deleted or cut. Plate only blurs its hidden input, which leaves nothing
 * focused and the keyboard dead until the next click.
 */
export const useCaretAfterBlockSelection = ({
  editor,
}: {
  editor: PlateEditor;
}) => {
  const isSelecting = usePluginOption(BlockSelectionPlugin, "isSelectingSome");
  const selectedIds = usePluginOption(BlockSelectionPlugin, "selectedIds");
  const lastSelected = useRef<{ id: unknown; index: number } | null>(null);

  useEffect(() => {
    if (isSelecting) {
      const [first] = editor
        .getApi(BlockSelectionPlugin)
        .blockSelection.getNodes({ sort: true });
      if (first) {
        lastSelected.current = { id: first[0].id, index: first[1][0] };
      }
      return;
    }
    if (!lastSelected.current) return;
    const { id, index } = lastSelected.current;
    lastSelected.current = null;

    // Wait for Plate to blur its input and for any click to move focus.
    const timer = setTimeout(() => {
      const options = editor.getOptions(BlockSelectionPlugin);
      if (options.isSelectionAreaVisible || !isFocusLost()) return;
      const remaining = editor.api.node({ at: [], match: { id } });
      const last = editor.children.length - 1;
      const path = remaining?.[1] ?? [Math.min(index, last)];
      // Already placed, e.g. after the letter typed over the selected block.
      const caret = editor.selection?.focus;
      if (!caret || !PathApi.isCommon(path, caret.path)) {
        const atEnd = remaining || index > last;
        const point = atEnd ? editor.api.end(path) : editor.api.start(path);
        if (!point) return;
        editor.tf.select(point);
      }
      editor.tf.focus();
    });
    return () => clearTimeout(timer);
  }, [editor, isSelecting, selectedIds]);
};
