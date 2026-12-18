import { useMatch } from "@tanstack/react-router";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { navItemAt } from "@/components/sidebar/nav-items";
import { MobileBackLink } from "@/components/page/mobile-back-link";
import type { Crumb } from "@/components/page/Page";

/**
 * The phone's version of the breadcrumb trail, which doesn't fit. A built-in
 * page shows its own name and icon. A page below another (an open task,
 * project or workflow, a project's settings) has its name in its content, so
 * this names the previous page instead, as Back.
 */
export function MobileBreadcrumb({ breadcrumb }: { breadcrumb: Crumb[] }) {
  const pathname = useMatch({ strict: false, select: (m) => m.pathname });
  const PageIcon = navItemAt(pathname)?.icon;

  const items = breadcrumb.map((crumb) =>
    typeof crumb === "string" ? { label: crumb } : crumb,
  );
  const title = items.at(-1)?.label ?? "";
  const parent = items.slice(0, -1).filter((item) => item.to).at(-1);

  return (
    <nav aria-label="breadcrumb" className="flex min-w-0 flex-1 items-center">
      {parent?.to ? (
        <MobileBackLink parent={{ to: parent.to, params: parent.params }} />
      ) : (
        <>
          {PageIcon && (
            <PageIcon aria-hidden className="ml-2 size-4 shrink-0" />
          )}
          <Tooltip>
            <TooltipTrigger asChild>
              <span
                aria-current="page"
                className="min-w-0 truncate px-2 text-base font-medium"
              >
                {title}
              </span>
            </TooltipTrigger>
            {title.length > 0 && <TooltipContent>{title}</TooltipContent>}
          </Tooltip>
        </>
      )}
    </nav>
  );
}
