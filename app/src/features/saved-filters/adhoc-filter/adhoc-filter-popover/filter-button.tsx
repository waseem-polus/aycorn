import { FilterIcon } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type Props = React.ComponentProps<typeof Button> & {
  /** Conditions applied: highlights the button and shows as a badge. */
  count: number;
};

/** The toolbar's Filter button. */
export function FilterButton({ count, className, ...props }: Props) {
  return (
    <Button
      variant="outline"
      size="sm"
      className={cn(
        "relative",
        count > 0 &&
          // The outline variant's dark styles win unless overridden too.
          "border-primary/40 bg-accent text-accent-foreground dark:border-primary/40 dark:bg-accent dark:hover:bg-accent",
        className,
      )}
      aria-label="Filter tasks"
      {...props}
    >
      <FilterIcon />
      Filter
      {count > 0 && (
        <Badge className="absolute -top-1.5 -right-1.5 h-4 min-w-4 justify-center px-1 text-[10px]">
          {count}
        </Badge>
      )}
    </Button>
  );
}
