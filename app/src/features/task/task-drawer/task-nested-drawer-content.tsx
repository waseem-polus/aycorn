import type { LucideIcon } from "lucide-react";
import {
  DrawerContent,
  DrawerDescription,
  DrawerHeader,
  DrawerTitle,
} from "@/components/ui/drawer";

/**
 * The shell of a drawer opened over the task drawer (Activity, Linked Tasks):
 * one width, height and header, so they read as one family. The body is
 * edge-to-edge; a panel insets itself by `px-5`, as on the task page's tabs.
 */
export function TaskNestedDrawerContent({
  icon: Icon,
  title,
  description,
  children,
}: {
  icon: LucideIcon;
  title: string;
  /** For screen readers; the title is what's shown. */
  description: string;
  children: React.ReactNode;
}) {
  return (
    <DrawerContent className="sm:min-w-2xl data-[vaul-drawer-direction=bottom]:h-[80vh]">
      <DrawerHeader className="shrink-0 px-5 pt-4 pb-2">
        <DrawerTitle className="flex items-center gap-2">
          <Icon className="size-4 stroke-muted-foreground" />
          {title}
        </DrawerTitle>
        <DrawerDescription className="sr-only">{description}</DrawerDescription>
      </DrawerHeader>
      <div className="flex min-h-0 flex-1 flex-col" data-vaul-no-drag>
        {children}
      </div>
    </DrawerContent>
  );
}
