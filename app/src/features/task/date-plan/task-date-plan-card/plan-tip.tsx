import { useState, type ComponentProps } from "react";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";

/**
 * A part of the timeline that says what it is: on hover, on focus, and on tap,
 * which a plain tooltip ignores.
 */
export function PlanTip({
  tip,
  className,
  ...props
}: ComponentProps<"button"> & { tip: string }) {
  const [open, setOpen] = useState(false);

  return (
    <Tooltip open={open} onOpenChange={setOpen}>
      <TooltipTrigger asChild>
        <button
          type="button"
          className={cn(
            "cursor-default outline-none focus-visible:z-10 focus-visible:ring-2 focus-visible:ring-ring",
            className,
          )}
          // Preventing the default keeps the tooltip's own press-to-close off.
          onPointerDown={(e) => e.preventDefault()}
          onClick={(e) => {
            e.preventDefault();
            setOpen(true);
          }}
          {...props}
        />
      </TooltipTrigger>
      <TooltipContent>{tip}</TooltipContent>
    </Tooltip>
  );
}
