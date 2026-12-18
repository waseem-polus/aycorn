import { Link, useCanGoBack, useRouter } from "@tanstack/react-router";
import { ChevronLeftIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";
import type { Crumb } from "@/components/page/Page";

/**
 * The phone's version of the breadcrumb trail: Back to the closest page above
 * this one, then this page's name. The full trail doesn't fit, and the pages
 * further up are all in the sidebar.
 *
 * With `backToPrevious`, Back returns to where the user came from, and the
 * parent is only the fallback for a page opened directly from its URL.
 */
export function MobileBreadcrumb({
  breadcrumb,
  backToPrevious = false,
}: {
  breadcrumb: Crumb[];
  backToPrevious?: boolean;
}) {
  const router = useRouter();
  const goesToPrevious = useCanGoBack() && backToPrevious;

  const handleBack = (e: React.MouseEvent) => {
    // A modified click still follows the link to the parent.
    if (!goesToPrevious || e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault();
    router.history.back();
  };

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
            onClick={handleBack}
            aria-label={goesToPrevious ? "Back" : `Back to ${parent.label}`}
          >
            <ChevronLeftIcon className="size-5" />
          </Link>
        </Button>
      )}
      <Tooltip>
        <TooltipTrigger asChild>
          <span
            aria-current="page"
            className={cn(
              "min-w-0 truncate text-base font-medium",
              // With no Back button, line the title up with the page's content.
              parent ? "px-1" : "px-2",
            )}
          >
            {title}
          </span>
        </TooltipTrigger>
        {title.length > 0 && <TooltipContent>{title}</TooltipContent>}
      </Tooltip>
    </nav>
  );
}
