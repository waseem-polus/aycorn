import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { SidebarTrigger } from "@/components/ui/sidebar";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import React, { createContext, useContext, useState } from "react";
import { createPortal } from "react-dom";
import { Toaster } from "@/components/ui/sonner";
import { SelectionContext, useSelection } from "@/hooks/useSelection";
import { useIsMobile } from "@/hooks/useMobile";
import { cn } from "@/lib/utils";
import { Link } from "@tanstack/react-router";
import { InfoIcon } from "lucide-react";
import { MobileBreadcrumb } from "@/components/page/mobile-breadcrumb";
import { CommandPaletteButton } from "@/features/command-palette/command-palette-button";

type HeaderSlot = {
  element: HTMLElement | null;
  setElement: (element: HTMLElement | null) => void;
};

const HeaderSlotContext = createContext<HeaderSlot>({
  element: null,
  setElement: () => {},
});

export function Page({ children }: { children: React.ReactNode }) {
  const [element, setElement] = useState<HTMLElement | null>(null);

  return (
    <HeaderSlotContext.Provider value={{ element, setElement }}>
      <div className="flex flex-col h-svh overflow-hidden">
        {children}
        <Toaster />
      </div>
    </HeaderSlotContext.Provider>
  );
}

/**
 * Renders into the phone header, left of search and the side nav, from anywhere
 * inside the `Page`. For a ⋯ menu whose state lives down in the page's content.
 */
export function PageHeaderActions({ children }: { children: React.ReactNode }) {
  const { element } = useContext(HeaderSlotContext);
  return element && createPortal(children, element);
}

export function PageContent({
  children,
  fullWidth = false,
  flush = false,
}: {
  children: React.ReactNode;
  fullWidth?: boolean;
  /** No padding, gap, or scrolling: the children lay out the whole area. */
  flush?: boolean;
}) {
  const selection = useSelection();
  const { SelectionArea } = selection;
  const isMobile = useIsMobile();

  const inner = (
    <div
      className={cn(
        "flex flex-col flex-1 min-h-0 w-full",
        flush ? "" : "gap-4 p-3 sm:p-6 md:gap-6 overflow-y-auto",
        fullWidth || flush ? "" : "max-w-352",
      )}
    >
      {children}
    </div>
  );

  return (
    <SelectionContext.Provider value={selection}>
      <div id="wasm" className="flex flex-1 flex-col grow overflow-hidden">
        {isMobile ? (
          <div className="@container/main flex flex-1 flex-col gap-2 items-center overflow-hidden">
            {inner}
          </div>
        ) : (
          <SelectionArea className="@container/main flex flex-1 flex-col gap-2 items-center overflow-hidden">
            {inner}
          </SelectionArea>
        )}
      </div>
    </SelectionContext.Provider>
  );
}

/**
 * A title block in the content, for a page below another: its header names it
 * only as the last crumb, or on a phone not at all. A built-in page passes its
 * `description` to `PageHeader` instead.
 */
export function PageTitle({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    // Kept compact so the page's real content gets the vertical space.
    <div className="flex flex-col gap-0.5">
      <h1 className="flex items-center gap-2 text-xl font-semibold">{title}</h1>
      <p className="text-sm text-muted-foreground">{description}</p>
    </div>
  );
}

export type Crumb =
  | string
  | {
      label: string;
      to?: string;
      params?: Record<string, string>;
    };

export function PageHeader({
  breadcrumb = [],
  description,
  children = <></>,
}: {
  breadcrumb: Crumb[];
  /** What a built-in page is for, shown behind an ⓘ after its crumb. */
  description?: string;
  children?: React.ReactNode;
}) {
  const isMobile = useIsMobile();
  const { setElement } = useContext(HeaderSlotContext);
  const lastCrumb = breadcrumb.at(-1);
  const title = typeof lastCrumb === "string" ? lastCrumb : lastCrumb?.label;

  return (
    // Sticky and opaque on mobile though nothing scrolls it: without a pinned,
    // filled bar at the top edge, iOS 26+ blurs the top of the home screen app.
    <header className="flex h-(--header-height) shrink-0 items-center gap-2 border-b max-md:sticky max-md:top-0 max-md:bg-background transition-[width,height] ease-linear group-has-data-[collapsible=icon]/sidebar-wrapper:h-(--header-height)">
      <div className="flex w-full items-center gap-1 px-1 md:px-4 lg:gap-2 lg:px-6">
        {!isMobile && (
          <>
            <SidebarTrigger className="-ml-1" />
            <Separator
              orientation="vertical"
              className="mx-2 data-[orientation=vertical]:h-4"
            />
          </>
        )}
        {isMobile ? (
          <MobileBreadcrumb breadcrumb={breadcrumb} />
        ) : (
          <Breadcrumb className="flex-1 min-w-0 overflow-hidden w-fit">
            <BreadcrumbList className="flex-nowrap w-full">
              <BreadcrumbItem>
                <BreadcrumbLink asChild>
                  <Link to="/">Home</Link>
                </BreadcrumbLink>
              </BreadcrumbItem>
              {breadcrumb.map((crumb, index) => {
                const item = typeof crumb === "string" ? { label: crumb } : crumb;
                const isLast = index === breadcrumb.length - 1;
                return (
                  <React.Fragment key={item.label}>
                    <BreadcrumbSeparator />
                    <BreadcrumbItem
                      // Only the last crumb (the current page) truncates; the
                      // links before it keep their full width.
                      className={isLast ? "min-w-0" : "shrink-0 text-nowrap"}
                    >
                      {!isLast && item.to ? (
                        <BreadcrumbLink asChild>
                          <Link to={item.to as string} params={item.params}>
                            {item.label}
                          </Link>
                        </BreadcrumbLink>
                      ) : (
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <BreadcrumbPage className="block truncate">
                              {item.label}
                            </BreadcrumbPage>
                          </TooltipTrigger>
                          {item.label.length > 0 && (
                            <TooltipContent>{item.label}</TooltipContent>
                          )}
                        </Tooltip>
                      )}
                      {isLast && description && (
                        <PageInfo
                          title={item.label}
                          description={description}
                        />
                      )}
                    </BreadcrumbItem>
                  </React.Fragment>
                );
              })}
            </BreadcrumbList>
          </Breadcrumb>
        )}
        {/* The crumb is the visible title; this is the page's heading. */}
        {description && (
          <div className="sr-only">
            <h1>{title}</h1>
            {isMobile && <p>{description}</p>}
          </div>
        )}
        <div className="ml-auto flex items-center gap-1 md:gap-2">
          {/* A page's own actions lead on a phone, so search and the side nav
              stay in the same spot on every page. */}
          {isMobile ? (
            <>
              <div ref={setElement} className="contents" />
              {children}
              <CommandPaletteButton />
              <SidebarTrigger className="size-11 text-muted-foreground [&_svg]:size-5" />
            </>
          ) : (
            <>
              <CommandPaletteButton />
              {children}
            </>
          )}
        </div>
      </div>
    </header>
  );
}

function PageInfo({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button
          variant="ghost"
          size="icon-sm"
          className="size-6 shrink-0 text-muted-foreground"
          aria-label={`About ${title}`}
        >
          <InfoIcon />
        </Button>
      </TooltipTrigger>
      <TooltipContent side="bottom">{description}</TooltipContent>
    </Tooltip>
  );
}
