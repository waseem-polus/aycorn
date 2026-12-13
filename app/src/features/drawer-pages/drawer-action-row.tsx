import { cn } from "@/lib/utils";

type Props = {
  icon: React.ReactNode;
  label: string;
  onClick: () => void;
  disabled?: boolean;
  /** Red, for Delete. */
  destructive?: boolean;
};

/** A paged drawer's touch-sized menu action (Move up, Duplicate, Delete…) — a drawer's `DropdownMenuItem`. */
export function DrawerActionRow({
  icon,
  label,
  onClick,
  disabled,
  destructive,
}: Props) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className={cn(
        "flex h-11 w-full items-center gap-3 rounded-md px-3 text-left text-sm outline-none",
        "hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50",
        "[&_svg]:size-4 [&_svg]:shrink-0 [&_svg]:text-muted-foreground",
        destructive && "text-destructive [&_svg]:text-destructive",
      )}
    >
      {icon}
      {label}
    </button>
  );
}
