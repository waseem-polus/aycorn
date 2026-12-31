import { DrawerOptionList } from "@/features/drawer-pages/drawer-option-list";
import { DrawerPageHeader } from "@/features/drawer-pages/drawer-page-header";
import { ExpandableDrawer } from "@/features/drawer-pages/expandable-drawer";
import { ProjectIcon } from "@/features/projects/project-icon";
import type { Project } from "@/types/types";

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  projects: Project[];
  onSelect: (projectId: number) => void;
};

/** Picks a new task's project on a phone — `NewTaskMenu`'s popover as a drawer. */
export function ProjectPickerDrawer({
  open,
  onOpenChange,
  projects,
  onSelect,
}: Props) {
  return (
    <ExpandableDrawer open={open} onOpenChange={onOpenChange}>
      <DrawerPageHeader
        title="New task"
        description="Choose the new task's project."
      />
      <DrawerOptionList
        label="Projects"
        searchPlaceholder="Search projects…"
        emptyMessage="No projects yet."
        options={projects.map((p) => ({
          key: p.ID,
          label: p.Name || "Untitled Project",
          lead: <ProjectIcon project={p} />,
        }))}
        selected={[]}
        onSelect={(key) => onSelect(Number(key))}
      />
    </ExpandableDrawer>
  );
}
