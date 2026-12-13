import { useState } from "react";
import { SavePlusIcon, TrashIcon } from "lucide-react";
import { DrawerHeaderButton } from "@/features/drawer-pages/drawer-header-button";
import { DrawerPageHeader } from "@/features/drawer-pages/drawer-page-header";
import { ExpandableDrawer } from "@/features/drawer-pages/expandable-drawer";
import { SaveFilterSubPage } from "@/features/saved-filters/adhoc-filter/adhoc-filter-popover/adhoc-filter-drawer/save-filter-sub-page";
import { ConditionBuilder } from "@/features/task-filters/conditions/condition-builder";
import type { ConditionOptionSources } from "@/features/task-filters/conditions/condition-builder-context";
import type { ConditionTreeAPI } from "@/features/task-filters/conditions/hooks/useConditionTree";

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  tree: ConditionTreeAPI;
  sources: ConditionOptionSources;
  /** Saves the conditions as a saved filter pinned to the view. */
  onSave: (name: string) => Promise<void>;
};

/**
 * The Filter on mobile: the ad hoc condition builder in a drawer, with
 * Clear (badged with the count) and Save filter in the header. The
 * builder's pickers open as pages over it.
 */
export function AdhocFilterDrawer({
  open,
  onOpenChange,
  tree,
  sources,
  onSave,
}: Props) {
  const [saving, setSaving] = useState(false);

  return (
    <ExpandableDrawer open={open} onOpenChange={onOpenChange}>
      <DrawerPageHeader
        title="Filter"
        description="Filter this view's tasks without saving anything."
        actions={
          <>
            <DrawerHeaderButton
              label="Clear conditions"
              icon={<TrashIcon />}
              count={tree.completeCount}
              disabled={tree.root.children.length === 0}
              onClick={tree.clearAll}
            />
            <DrawerHeaderButton
              label="Save filter"
              icon={<SavePlusIcon />}
              disabled={tree.completeCount === 0}
              onClick={() => setSaving(true)}
            />
          </>
        }
      />
      <div className="min-h-0 flex-1 overflow-y-auto p-4" data-vaul-no-drag>
        <ConditionBuilder tree={tree} sources={sources} showHeader={false} />
      </div>
      <SaveFilterSubPage
        open={saving}
        onOpenChange={setSaving}
        onSave={async (name) => {
          await onSave(name);
          setSaving(false);
          onOpenChange(false);
        }}
      />
    </ExpandableDrawer>
  );
}
