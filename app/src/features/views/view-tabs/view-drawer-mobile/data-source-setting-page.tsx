import { TrashIcon } from "lucide-react";
import { DrawerHeaderButton } from "@/features/drawer-pages/drawer-header-button";
import { DrawerPageHeader } from "@/features/drawer-pages/drawer-page-header";
import { toDefinition } from "@/features/saved-filters/filter-definition";
import { ConditionBuilder } from "@/features/task-filters/conditions/condition-builder";
import type { ConditionOptionSources } from "@/features/task-filters/conditions/condition-builder-context";
import { useConditionTree } from "@/features/task-filters/conditions/hooks/useConditionTree";
import { useDebouncedSourceSave } from "@/features/views/hooks/useDebouncedSourceSave";
import type { BoardView, ViewPatch } from "@/features/views/view-types";

type Props = {
  view: BoardView;
  sources: ConditionOptionSources;
  onUpdate: (patch: ViewPatch) => void;
  onBack: () => void;
};

/**
 * Data source as a drawer page: the view's condition tree, saved like the
 * desktop flyout (shortly after the last edit, and on leaving). Clear —
 * every condition and group — is the header's trash, badged with how many
 * conditions apply.
 */
export function DataSourceSettingPage({
  view,
  sources,
  onUpdate,
  onBack,
}: Props) {
  const source = useDebouncedSourceSave(view, (root) =>
    onUpdate({ source: toDefinition(root) }),
  );
  const tree = useConditionTree(source.root, source.update);

  return (
    <>
      <DrawerPageHeader
        title="Data source"
        description={`Which tasks the ${view.Name} view shows.`}
        onBack={onBack}
        actions={
          <DrawerHeaderButton
            label="Clear conditions"
            icon={<TrashIcon />}
            count={tree.completeCount}
            disabled={tree.root.children.length === 0}
            onClick={tree.clearAll}
          />
        }
      />
      <div className="min-h-0 flex-1 overflow-y-auto p-4" data-vaul-no-drag>
        <ConditionBuilder tree={tree} sources={sources} showHeader={false} />
      </div>
    </>
  );
}
