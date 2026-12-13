import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DRAWER_ICON_BUTTON } from "@/features/drawer-pages/drawer-sizes";
import { cn } from "@/lib/utils";

type Props = {
  /** What it does, for screen readers: "Clear conditions", "New view". */
  label: string;
  icon: React.ReactNode;
  onClick: () => void;
  disabled?: boolean;
  /** Shown as a badge when above zero — e.g. how many things Clear removes. */
  count?: number;
};

/**
 * An action in a drawer page's header: a ghost icon button at touch size.
 * Actions on the page's content as a whole (add one, clear all) live here
 * rather than in rows inside the page. A count badge says what it acts on.
 */
export function DrawerHeaderButton({
  label,
  icon,
  onClick,
  disabled,
  count,
}: Props) {
  const showCount = !!count && count > 0;
  return (
    <Button
      variant="ghost"
      size="icon"
      className={cn(DRAWER_ICON_BUTTON, "relative")}
      aria-label={showCount ? `${label} (${count})` : label}
      disabled={disabled}
      onClick={onClick}
    >
      {icon}
      {showCount && (
        <Badge
          aria-hidden
          className="absolute top-1 right-0.5 h-4 min-w-4 justify-center px-1 text-[10px]"
        >
          {count}
        </Badge>
      )}
    </Button>
  );
}
