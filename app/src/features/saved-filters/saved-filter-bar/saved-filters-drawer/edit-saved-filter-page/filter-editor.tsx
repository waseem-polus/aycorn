import { useState } from "react";
import { FunnelXIcon, TrashIcon } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { DrawerHeaderButton } from "@/features/drawer-pages/drawer-header-button";
import { DrawerPageHeader } from "@/features/drawer-pages/drawer-page-header";
import type { BoardSavedFiltersAPI } from "@/features/saved-filters/hooks/useBoardSavedFilters";
import type { SavedFilter } from "@/features/saved-filters/saved-filter-types";
import { UnsavedChangesAlert } from "@/features/saved-filters/unsaved-changes-alert";
import { ConditionBuilder } from "@/features/task-filters/conditions/condition-builder";
import type { ConditionOptionSources } from "@/features/task-filters/conditions/condition-builder-context";
import { useConditionTree } from "@/features/task-filters/conditions/hooks/useConditionTree";

type Props = {
  api: BoardSavedFiltersAPI;
  sources: ConditionOptionSources;
  filter: SavedFilter;
  /** Just created: focus and select the placeholder name. */
  isNew: boolean;
  onBack: () => void;
  /** Takes the filter off this view (it stays on /filters and other views). */
  onRemove: () => void;
};

/**
 * The edit page once its filter is loaded: a header with Clear conditions
 * (badged with the count; a draft change, like any edit) and Remove from
 * view, then the name, conditions, and the commit controls.
 */
export function FilterEditor({
  api,
  sources,
  filter,
  isNew,
  onBack,
  onRemove,
}: Props) {
  const [name, setName] = useState(filter.Name);
  const [saveAsOpen, setSaveAsOpen] = useState(false);
  const tree = useConditionTree(api.treeOf(filter), (fn) =>
    api.updateTree(filter.ID, fn),
  );

  const commitName = () => {
    const trimmed = name.trim();
    if (!trimmed) setName(filter.Name);
    else if (trimmed !== filter.Name) void api.rename(filter.ID, trimmed);
  };

  return (
    <>
      <DrawerPageHeader
        title={filter.Name}
        description="Rename the saved filter and edit its conditions."
        onBack={onBack}
        actions={
          <>
            <DrawerHeaderButton
              label="Clear conditions"
              icon={<FunnelXIcon />}
              count={tree.completeCount}
              disabled={tree.root.children.length === 0}
              onClick={tree.clearAll}
            />
            <DrawerHeaderButton
              label="Remove from view"
              icon={<TrashIcon />}
              onClick={onRemove}
            />
          </>
        }
      />
      <div
        className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto p-4"
        data-vaul-no-drag
      >
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="saved-filter-name">Name</Label>
          <Input
            id="saved-filter-name"
            value={name}
            autoFocus={isNew}
            onFocus={(e) => isNew && e.currentTarget.select()}
            onChange={(e) => setName(e.target.value)}
            onBlur={commitName}
            onKeyDown={(e) => {
              // Typing must not reach app shortcuts.
              e.stopPropagation();
              if (e.key === "Enter") e.currentTarget.blur();
            }}
          />
        </div>

        <ConditionBuilder tree={tree} sources={sources} showHeader={false} />

        {api.isEdited(filter) && (
          <UnsavedChangesAlert
            onSave={() => void api.save(filter.ID)}
            onSaveAsNew={async (newName) => {
              await api.saveAsNew(filter.ID, newName);
              onBack();
            }}
            onDiscard={() => api.discard(filter.ID)}
            defaultName={`${filter.Name} copy`}
            saveAsOpen={saveAsOpen}
            onSaveAsOpenChange={setSaveAsOpen}
          />
        )}
      </div>
    </>
  );
}
