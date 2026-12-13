import { TrashIcon } from "lucide-react";
import type { MultiSelectOptionGroup } from "@/components/ui/multi-select-combobox";
import { DrawerHeaderButton } from "@/features/drawer-pages/drawer-header-button";
import { DrawerOptionList } from "@/features/drawer-pages/drawer-option-list";
import { DrawerPageHeader } from "@/features/drawer-pages/drawer-page-header";
import type { Board } from "@/features/saved-filters/saved-filter-types";
import {
  DATE_GROUP_KEYS,
  GRANULARITIES,
  GROUP_LABELS,
  viewGroupings,
} from "@/features/views/view-groupings";
import type {
  BoardView,
  Granularity,
  GroupByKey,
  ViewPatch,
} from "@/features/views/view-types";

type Props = {
  view: BoardView;
  board: Board;
  onUpdate: (patch: ViewPatch) => void;
  onBack: () => void;
};

const NO_GROUPING = "__none";
/** Granularity options share the list with groupings, keyed apart by this prefix. */
const GRANULARITY = "granularity:";

/** Lists grouped by a date also pick a granularity, so picking one stays on the page to show it. */
const needsGranularity = (view: BoardView, groupBy: GroupByKey | null) =>
  view.Type === "list" && groupBy !== null && DATE_GROUP_KEYS.includes(groupBy);

/**
 * Group by as a drawer page: the desktop flyout's searchable choices as a
 * `DrawerOptionList`. Picking one goes back, unless it's a date grouping on a
 * list, whose granularity then shows as a second group. The header's trash
 * clears the grouping (No grouping), where the layout allows none.
 */
export function GroupBySettingPage({ view, board, onUpdate, onBack }: Props) {
  const groupings = viewGroupings(view.Type, board);
  const granularity = view.GroupOptions.granularity ?? "week";

  const groups: MultiSelectOptionGroup[] = [
    {
      label: "",
      options: [
        ...(groupings.optional
          ? [{ key: NO_GROUPING, label: "No grouping" }]
          : []),
        ...groupings.options.map((key) => ({ key, label: GROUP_LABELS[key] })),
      ],
    },
    ...(needsGranularity(view, view.GroupBy)
      ? [
          {
            label: "Granularity",
            options: GRANULARITIES.map((g) => ({
              key: `${GRANULARITY}${g.value}`,
              label: `By ${g.label.toLowerCase()}`,
            })),
          },
        ]
      : []),
  ];

  const select = (key: string | number) => {
    const value = String(key);
    if (value.startsWith(GRANULARITY)) {
      onUpdate({
        groupOptions: {
          ...view.GroupOptions,
          granularity: value.slice(GRANULARITY.length) as Granularity,
        },
      });
      return;
    }
    const groupBy = value === NO_GROUPING ? null : (value as GroupByKey);
    onUpdate({ groupBy });
    if (!needsGranularity(view, groupBy)) onBack();
  };

  return (
    <>
      <DrawerPageHeader
        title="Group by"
        description={`How the ${view.Name} view groups its tasks.`}
        onBack={onBack}
        actions={
          groupings.optional && (
            <DrawerHeaderButton
              label="Clear grouping"
              icon={<TrashIcon />}
              disabled={view.GroupBy === null}
              onClick={() => onUpdate({ groupBy: null })}
            />
          )
        }
      />
      <DrawerOptionList
        label="Group by"
        groups={groups}
        selected={[view.GroupBy ?? NO_GROUPING, `${GRANULARITY}${granularity}`]}
        onSelect={select}
        searchPlaceholder="Group by…"
      />
    </>
  );
}
