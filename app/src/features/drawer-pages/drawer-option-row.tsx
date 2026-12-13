import { CheckIcon } from "lucide-react";
import { cn } from "@/lib/utils";

type Props = {
  selected: boolean;
  onClick: () => void;
  /** Leading icon, e.g. a view's. */
  icon?: React.ReactNode;
  children: React.ReactNode;
  /** A second, muted line under the label. */
  description?: string;
  /** Muted text at the right edge, e.g. a count. */
  sublabel?: string;
  /**
   * `check` marks the one chosen row (single pick, highlighted); `checkbox`
   * shows a box on every row, for picking several.
   */
  indicator?: "check" | "checkbox";
  /**
   * As an `option` inside a `listbox` (see `DrawerOptionList`); otherwise a
   * plain button marked `aria-current` — e.g. beside other buttons in a row.
   */
  role?: "option";
  className?: string;
};

/**
 * One choice in a paged drawer's pick list (a view, a grouping, a sort
 * property…): a touch-sized row showing whether it's chosen.
 */
export function DrawerOptionRow({
  selected,
  onClick,
  icon,
  children,
  description,
  sublabel,
  indicator = "check",
  role,
  className,
}: Props) {
  const checkbox = indicator === "checkbox";

  return (
    <button
      type="button"
      role={role}
      aria-selected={role === "option" ? selected : undefined}
      aria-current={role === "option" ? undefined : selected || undefined}
      data-drawer-option=""
      onClick={onClick}
      className={cn(
        "flex min-h-11 w-full items-center gap-3 rounded-md px-3 py-2 text-left text-sm outline-none",
        "hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring",
        // A single pick highlights the chosen row; a multi pick's boxes say it instead.
        !checkbox && "aria-[current=true]:bg-accent aria-selected:bg-accent",
        "[&_svg]:size-4 [&_svg]:shrink-0",
        description && "items-start",
        className,
      )}
    >
      {checkbox && (
        <span
          aria-hidden
          className={cn(
            "flex size-4 shrink-0 items-center justify-center rounded-[4px] border border-input",
            description && "mt-0.5",
            selected && "border-primary bg-primary text-primary-foreground",
          )}
        >
          {selected && <CheckIcon className="size-3.5!" />}
        </span>
      )}
      {icon}
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="break-words">{children}</span>
        {description && (
          <span className="text-xs text-muted-foreground">{description}</span>
        )}
      </span>
      {sublabel && (
        <span className="shrink-0 text-xs text-muted-foreground">
          {sublabel}
        </span>
      )}
      {!checkbox && selected && <CheckIcon className="text-muted-foreground" />}
    </button>
  );
}
