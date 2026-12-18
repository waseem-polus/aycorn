import { Link, useRouter } from "@tanstack/react-router";
import { ChevronLeftIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { usePageLabel } from "@/features/navigation/usePageLabel";
import { usePreviousPage } from "@/features/navigation/usePreviousPage";

/**
 * A phone header's Back for a page whose own name is its title below: it names
 * the page the user came from, with its icon. A page
 * opened directly from its URL goes up to its parent instead.
 */
export function MobileBackLink({
  parent,
}: {
  parent: { to: string; params?: Record<string, string> };
}) {
  const router = useRouter();
  const previous = usePreviousPage();
  const parentPath = router.buildLocation({
    to: parent.to,
    params: parent.params,
  }).pathname;
  const pathname = previous?.pathname ?? parentPath;
  const { label, icon } = usePageLabel(pathname);

  const handleClick = (e: React.MouseEvent) => {
    // A modified click still opens the link in a new tab.
    if (!previous || e.metaKey || e.ctrlKey || e.shiftKey) return;
    // Back, not a new visit, so the page returns as it was left.
    e.preventDefault();
    previous.goBack();
  };

  // Going up replaces this page; otherwise the parent's Back would return here.
  const replace = !previous;

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button
          asChild
          variant="ghost"
          className="h-11 min-w-11 shrink justify-start gap-2 px-2 text-base text-muted-foreground has-[>svg]:px-2"
        >
          <Link to={pathname} replace={replace} onClick={handleClick}>
            <ChevronLeftIcon className="size-5" />
            {icon && (
              <span aria-hidden className="flex shrink-0">
                {icon}
              </span>
            )}
            <span className="truncate">
              {label ? (
                <>
                  <span className="sr-only">Back to </span>
                  {label}
                </>
              ) : (
                "Back"
              )}
            </span>
          </Link>
        </Button>
      </TooltipTrigger>
      {label && <TooltipContent>{label}</TooltipContent>}
    </Tooltip>
  );
}
