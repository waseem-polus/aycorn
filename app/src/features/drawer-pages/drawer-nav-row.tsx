import { ChevronRightIcon } from "lucide-react";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";

type Props = {
  icon: React.ReactNode;
  label: string;
  /** The current setting, shown at the row's right edge. */
  value?: React.ReactNode;
  disabled?: boolean;
  /** Opens the row's page. */
  onClick: () => void;
};

/** A paged drawer's row that opens a page for one setting — the touch-sized stand-in for a flyout. */
export function DrawerNavRow({ icon, label, value, disabled, onClick }: Props) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className={cn(
        "flex h-11 w-full items-center gap-3 rounded-md px-3 text-left text-sm outline-none",
        "hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50",
        "[&_svg]:size-4 [&_svg]:shrink-0",
      )}
    >
      {icon}
      <span className="flex-1">{label}</span>
      {value !== undefined && (
        <Tooltip>
          <TooltipTrigger asChild>
            <span className="max-w-40 truncate text-muted-foreground">
              {value}
            </span>
          </TooltipTrigger>
          <TooltipContent>{value}</TooltipContent>
        </Tooltip>
      )}
      <ChevronRightIcon className="text-muted-foreground" />
    </button>
  );
}
