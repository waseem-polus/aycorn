import { BlockSelectionPlugin } from "@platejs/selection/react";
import { getPluginTypes, isHotkey, KEYS, PathApi } from "platejs";

import { BlockSelection } from "@/components/ui/block-selection";
import { letNextEscapePass } from "@/features/editor/editor-escape";
import { useCaretAfterBlockSelection } from "@/features/editor/hooks/useCaretAfterBlockSelection";

export const hasSelectableClass = ({
  attributes,
  className,
}: {
  attributes: { className?: string };
  className?: string;
}) =>
  [className, attributes.className]
    .filter(Boolean)
    .join(" ")
    .includes("slate-selectable");

export const BlockSelectionKit = [
  BlockSelectionPlugin.configure(({ editor }) => ({
    options: {
      areaOptions: {
        // `boundaries` and `container` are left to the plugin: the editor has
        // no uid yet when this runs, so setting them here breaks drag-select.
        features: { singleTap: { allow: false } },
        behaviour: {
          scrolling: { speedDivider: 0.8 },
          startThreshold: 4,
        },
      },
      enableContextMenu: true,
      isSelectable: (element) =>
        !getPluginTypes(editor, [KEYS.column, KEYS.codeLine, KEYS.td]).includes(
          element.type,
        ),
      // Escape returns to the text: to the caret if it's in a selected block,
      // else to the end of the first one.
      onKeyDownSelecting: (editor, e) => {
        if (!isHotkey("escape")(e)) return;
        const { blockSelection } = editor.getApi(BlockSelectionPlugin);
        const nodes = blockSelection.getNodes({ sort: true });
        if (nodes.length === 0) return;
        const caret = editor.selection?.focus;
        const caretIsSelected =
          caret && nodes.some(([, path]) => PathApi.isCommon(path, caret.path));
        blockSelection.deselect();
        editor.tf.select(
          caretIsSelected ? caret : editor.api.end(nodes[0][1])!,
        );
        editor.tf.focus();
        letNextEscapePass();
      },
    },
    useHooks: useCaretAfterBlockSelection,
    render: {
      belowRootNodes: (props) => <BlockSelection {...(props as any)} />,
    },
  })),
];
