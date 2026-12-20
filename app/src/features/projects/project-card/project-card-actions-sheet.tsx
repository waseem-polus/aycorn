import { DrawerPageHeader } from "@/features/drawer-pages/drawer-page-header";
import { ExpandableDrawer } from "@/features/drawer-pages/expandable-drawer";
import type { ProjectCardActions } from "@/features/projects/project-card/project-card-actions";
import { ProjectCardActionRows } from "@/features/projects/project-card/project-card-action-rows";

type Props = ProjectCardActions & {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Starts the page's reorder mode; leave out where there isn't one. */
  onReorder?: () => void;
};

/**
 * A project card's ⋯ menu on a phone. Render it beside the card, not inside:
 * its touches would otherwise bubble through the React tree into the card's
 * navigate-on-click and drag listeners.
 */
export function ProjectCardActionsSheet({
  open,
  onOpenChange,
  ...actions
}: Props) {
  return (
    <ExpandableDrawer open={open} onOpenChange={onOpenChange} fitContent>
      <DrawerPageHeader
        title={actions.project.Name || "New Project"}
        description="Rename, move, configure, archive or delete the project."
      />
      <ProjectCardActionRows {...actions} onClose={() => onOpenChange(false)} />
    </ExpandableDrawer>
  );
}
