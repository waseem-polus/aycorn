import type { Project, ProjectFolder } from "@/types/types";

/** What a project card's ⋯ offers, shared by its desktop menu and its mobile sheet. */
export type ProjectCardActions = {
  project: Project;
  folders: ProjectFolder[];
  onRename: () => void;
  onIconSelect: (iconName: string) => void;
  onColorSelect: (color: string) => void;
  onTogglePin: () => void;
  onToggleArchive: () => void;
  onDuplicate: () => void;
  onMoveToFolder: (folderId: number) => void;
  onSettings: () => void;
  onWorkflow: () => void;
  onDelete: () => void;
};
