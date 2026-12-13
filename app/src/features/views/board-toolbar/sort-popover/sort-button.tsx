import { ArrowUpDownIcon } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { sortSummary } from "@/features/views/view-sorts";
import type { SortRule } from "@/features/views/view-types";
import { cn } from "@/lib/utils";

type Props = React.ComponentProps<typeof Button> & {
  rules: SortRule[];
  /** Sorting applies and has rules: highlighted, labelled with the sort. */
  active: boolean;
};

/** The toolbar's Sort button: the current sort as its label, the rule count as a badge. */
export function SortButton({ rules, active, className, ...props }: Props) {
  return (
    <Button
      variant="outline"
      size="sm"
      className={cn(
        "relative",
        active &&
          // The outline variant's dark styles win unless overridden too.
          "border-primary/40 bg-accent text-accent-foreground dark:border-primary/40 dark:bg-accent dark:hover:bg-accent",
        className,
      )}
      aria-label="Sort tasks"
      {...props}
    >
      <ArrowUpDownIcon />
      {(active && sortSummary(rules)) || "Sort"}
      {active && rules.length > 1 && (
        <Badge className="absolute -top-1.5 -right-1.5 h-4 min-w-4 justify-center px-1 text-[10px]">
          {rules.length}
        </Badge>
      )}
    </Button>
  );
}
