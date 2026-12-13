import { PlusIcon, Settings2Icon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DrawerHeaderButton } from "@/features/drawer-pages/drawer-header-button";
import { DrawerOptionRow } from "@/features/drawer-pages/drawer-option-row";
import { DrawerPageHeader } from "@/features/drawer-pages/drawer-page-header";
import { ViewIcon } from "@/features/views/view-icon";
import type { BoardView } from "@/features/views/view-types";

type Props = {
  views: BoardView[];
  selectedId: number | null;
  onSelect: (id: number) => void;
  onAdd: () => void;
  /** Opens a view's settings, without switching to it. */
  onOpenSettings: (id: number) => void;
};

/** The views drawer's first page: New view up top, then every view with its own settings button. */
export function ViewsPage({
  views,
  selectedId,
  onSelect,
  onAdd,
  onOpenSettings,
}: Props) {
  return (
    <>
      <DrawerPageHeader
        title="Views"
        description="Switch views, add one, or change a view's settings."
        actions={
          <DrawerHeaderButton
            label="New view"
            icon={<PlusIcon />}
            onClick={onAdd}
          />
        }
      />
      <div className="min-h-0 flex-1 overflow-y-auto p-2" data-vaul-no-drag>
        <div aria-label="Views" className="flex flex-col gap-0.5">
          {views.map((view) => (
            <div key={view.ID} className="flex items-center gap-1">
              <DrawerOptionRow
                selected={view.ID === selectedId}
                onClick={() => onSelect(view.ID)}
                icon={<ViewIcon view={view} />}
              >
                {view.Name}
              </DrawerOptionRow>
              <Button
                variant="ghost"
                size="icon"
                className="size-11 shrink-0 text-muted-foreground"
                aria-label={`${view.Name} settings`}
                onClick={() => onOpenSettings(view.ID)}
              >
                <Settings2Icon />
              </Button>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
