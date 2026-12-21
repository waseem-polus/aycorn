import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { Link } from "@tanstack/react-router";
import { GripVertical, PinOffIcon } from "lucide-react";
import { toast } from "sonner";
import {
  SidebarMenuAction,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { ProjectIcon } from "@/features/projects/project-icon";
import { useProjectMutation } from "@/queries/useProjectMutation";
import { cn } from "@/lib/utils";
import type { Project } from "@/types/types";

type Props = {
  project: Project;
  isReordering: boolean;
};

export function PinnedProjectItem({ project, isReordering }: Props) {
  const { isMobile } = useSidebar();
  const { setPinned } = useProjectMutation(project.ID);

  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: project.ID });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  const displayName = project.Name !== "" ? project.Name : "New Project";

  const handleUnpin = () =>
    setPinned.mutate(false, {
      onError: () => toast.error("Failed to unpin project."),
    });

  // In reorder mode the row is a drag target, not a link — navigating mid-drag
  // would throw the user out of the sidebar.
  if (isReordering) {
    return (
      <SidebarMenuItem
        ref={setNodeRef}
        style={style}
        data-task-card=""
        className={cn(isDragging && "opacity-50")}
      >
        <SidebarMenuButton
          asChild
          className={cn(
            "cursor-grab active:cursor-grabbing",
            isMobile && "pr-12!",
          )}
        >
          <div
            data-drag-handle=""
            style={{ touchAction: "none" }}
            {...attributes}
            {...listeners}
          >
            <ProjectIcon project={project} />
            <span className="truncate">{displayName}</span>
          </div>
        </SidebarMenuButton>
        {/* Takes the unpin button's place. Only a hint: presses pass through to the
            row, which is the drag target. */}
        <SidebarMenuAction asChild className="pointer-events-none">
          <span aria-hidden>
            <GripVertical className="text-muted-foreground" />
          </span>
        </SidebarMenuAction>
      </SidebarMenuItem>
    );
  }

  return (
    <SidebarMenuItem>
      {/* On a phone, room for the touch-sized unpin button. */}
      <SidebarMenuButton asChild className={cn(isMobile && "pr-12!")}>
        <Link to="/project/$projectId" params={{ projectId: String(project.ID) }}>
          <ProjectIcon project={project} />
          <span className="truncate">{displayName}</span>
        </Link>
      </SidebarMenuButton>
      <Tooltip>
        <TooltipTrigger asChild>
          <SidebarMenuAction
            showOnHover
            // Muted and smaller than the default action so it reads as a
            // secondary affordance; brightens only when hovered itself.
            className="text-muted-foreground peer-hover/menu-button:text-muted-foreground peer-data-[active=true]/menu-button:text-muted-foreground hover:text-sidebar-foreground rounded-sm hover:bg-transparent [&>svg]:size-3.5"
            onClick={handleUnpin}
            disabled={setPinned.isPending}
          >
            <PinOffIcon />
            <span className="sr-only">Unpin</span>
          </SidebarMenuAction>
        </TooltipTrigger>
        <TooltipContent side="right">Unpin</TooltipContent>
      </Tooltip>
    </SidebarMenuItem>
  );
}
