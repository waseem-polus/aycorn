import * as React from "react";
import {
  Outlet,
  createRootRoute,
  useRouterState,
} from "@tanstack/react-router";
import { AppSidebar } from "@/components/sidebar/AppSidebar";
import { CommandPaletteProvider } from "@/features/command-palette/command-palette-provider";
import { GlobalCommands } from "@/features/command-palette/global-commands";
import { TaskDrawerProvider } from "@/features/task/task-drawer/task-drawer-provider";
import { EditorDndProvider } from "@/features/editor/editor-dnd-provider";
import {
  SidebarInset,
  SidebarProvider,
  useSidebar,
} from "@/components/ui/sidebar";

export const Route = createRootRoute({
  component: RootComponent,
});

function MobileSidebarClose() {
  const { isMobile, setOpenMobile } = useSidebar();
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  React.useEffect(() => {
    if (isMobile) setOpenMobile(false);
  }, [pathname]);

  React.useEffect(() => {
    if (!isMobile) return;
    const handleClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (target.closest("[data-sidebar]") && target.closest("a")) {
        setOpenMobile(false);
      }
    };
    document.addEventListener("click", handleClick);
    return () => document.removeEventListener("click", handleClick);
  }, [isMobile, setOpenMobile]);

  return null;
}

function RootComponent() {
  const sidebarCookie = document.cookie
    .split("; ")
    .find((c) => c.startsWith("sidebar_state="))
    ?.split("=")[1];
  const defaultSidebarOpen = sidebarCookie !== "false";

  return (
    <SidebarProvider
      defaultOpen={defaultSidebarOpen}
      style={
        {
          "--sidebar-width": "calc(var(--spacing) * 72)",
        } as React.CSSProperties
      }
    >
      <EditorDndProvider>
        <CommandPaletteProvider>
          <TaskDrawerProvider>
            <GlobalCommands />
            <MobileSidebarClose />
            <AppSidebar variant="inset" />
            {/* min-w-0: a flex item won't shrink below its content's
                min-content width by default, so a long breadcrumb (e.g. a
                task title) would widen the page and push content off screen. */}
            <SidebarInset className="min-w-0">
              <Outlet />
            </SidebarInset>
          </TaskDrawerProvider>
        </CommandPaletteProvider>
      </EditorDndProvider>
    </SidebarProvider>
  );
}
