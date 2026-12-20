import { useState } from "react";
import { ChevronDown, PackagePlusIcon, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { CreateProjectMenu } from "@/features/projects/create-project-menu";
import { FolderPlusCornerIcon } from "@/features/projects/folder-plus-corner-icon";
import { NewDrawer } from "@/features/projects/projects-page/new-button/new-drawer";
import { useIsMobile } from "@/hooks/useMobile";

type Props = {
  onCreateFolder: () => void;
  creatingFolder: boolean;
};

/**
 * The page's split New button: pressing it creates a project, its chevron
 * offers the other kinds (a category) in a menu, or a drawer on a phone.
 */
export function NewButton({ onCreateFolder, creatingFolder }: Props) {
  const isMobile = useIsMobile();
  const [drawerOpen, setDrawerOpen] = useState(false);

  return (
    <CreateProjectMenu
      navigateOnCreate
      renderTrigger={({ onClick, disabled, open }) =>
        isMobile ? (
          <div className="flex shrink-0">
            <Button
              size="icon"
              className="size-12 rounded-r-none"
              aria-label="New project"
              aria-haspopup="dialog"
              aria-expanded={open}
              disabled={disabled}
              onClick={onClick}
            >
              <Plus className="size-5" />
            </Button>
            <Button
              size="icon"
              className="h-12 w-11 rounded-l-none border-l border-primary-foreground/25"
              aria-label="Choose what to create"
              aria-haspopup="dialog"
              aria-expanded={drawerOpen}
              onClick={() => setDrawerOpen(true)}
            >
              <ChevronDown />
            </Button>
            <NewDrawer
              open={drawerOpen}
              onOpenChange={setDrawerOpen}
              onCreateProject={onClick}
              onCreateFolder={onCreateFolder}
              disabled={disabled || creatingFolder}
            />
          </div>
        ) : (
          <div className="flex shrink-0">
            <Button
              className="rounded-r-none"
              aria-label="New project"
              aria-haspopup="dialog"
              aria-expanded={open}
              disabled={disabled}
              onClick={onClick}
            >
              <Plus />
              New
            </Button>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  size="icon"
                  className="w-8 rounded-l-none border-l border-primary-foreground/25"
                  aria-label="Choose what to create"
                >
                  <ChevronDown />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent
                align="end"
                // Choosing Project opens the workflow picker, which takes focus.
                onCloseAutoFocus={(e) => {
                  if (open) e.preventDefault();
                }}
              >
                <DropdownMenuItem disabled={disabled} onSelect={onClick}>
                  <FolderPlusCornerIcon />
                  Project
                </DropdownMenuItem>
                <DropdownMenuItem
                  disabled={creatingFolder}
                  onSelect={onCreateFolder}
                >
                  <PackagePlusIcon />
                  Category
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        )
      }
    />
  );
}
