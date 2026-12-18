import { Link } from "@tanstack/react-router";
import { ChevronLeftIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import type { Crumb } from "@/components/page/Page";

/**
 * The phone's version of the breadcrumb trail: Back to the closest page above
 * this one, then this page's name. The full trail doesn't fit, and the pages
 * further up are all in the sidebar.
 */
export function MobileBreadcrumb({ breadcrumb }: { breadcrumb: Crumb[] }) {
  const items = breadcrumb.map((crumb) =>
    typeof crumb === "string" ? { label: crumb } : crumb,
  );
  const current = items.at(-1);
  const title = current?.mobileLabel ?? current?.label ?? "";
  const parent = items.slice(0, -1).filter((item) => item.to).at(-1);

  return (
    <nav aria-label="breadcrumb" className="flex min-w-0 flex-1 items-center">
      {parent && (
        <Button asChild variant="ghost" size="icon" className="size-11">
          <Link
            to={parent.to as string}
            params={parent.params}
            aria-label={`Back to ${parent.label}`}
          >
            <ChevronLeftIcon className="size-5" />
          </Link>
        </Button>
      )}
      <Tooltip>
        <TooltipTrigger asChild>
          <span
            aria-current="page"
            className="min-w-0 truncate px-1 text-base font-medium"
          >
            {title}
          </span>
        </TooltipTrigger>
        {title.length > 0 && <TooltipContent>{title}</TooltipContent>}
      </Tooltip>
    </nav>
  );
}
