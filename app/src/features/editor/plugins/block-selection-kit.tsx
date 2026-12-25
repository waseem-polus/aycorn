import { BlockSelectionPlugin } from "@platejs/selection/react";
import { getPluginTypes, KEYS } from "platejs";

import { BlockSelection } from "@/components/ui/block-selection";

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
    },
    render: {
      belowRootNodes: (props) => <BlockSelection {...(props as any)} />,
    },
  })),
];
