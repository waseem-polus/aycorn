import { UserIcon } from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";

/**
 * A task's assignee: an avatar with their initial and their name, or a ghost
 * icon when unassigned ("Unassigned" appears while the row is hovered).
 * `nameClassName` lets a responsive row drop the name to just the avatar.
 */
export function AssigneeFact({
  assignee,
  nameClassName,
  className,
}: {
  assignee: string;
  nameClassName?: string;
  className?: string;
}) {
  const name = assignee.trim();

  if (name === "") {
    return (
      <span
        className={cn(
          "inline-flex min-w-0 items-center gap-1.5 text-xs text-muted-foreground",
          className,
        )}
      >
        <UserIcon
          aria-label="Unassigned"
          className="size-4 shrink-0 opacity-60"
        />
      </span>
    );
  }

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <span
          className={cn(
            "inline-flex min-w-0 items-center gap-1.5 text-sm",
            className,
          )}
        >
          <Avatar className="size-5">
            <AvatarFallback className="text-[0.625rem] font-semibold uppercase">
              {name[0]}
            </AvatarFallback>
          </Avatar>
          <span
            className={cn("truncate text-xs text-muted-foreground", nameClassName)}
          >
            {name}
          </span>
        </span>
      </TooltipTrigger>
      <TooltipContent>{name}</TooltipContent>
    </Tooltip>
  );
}
