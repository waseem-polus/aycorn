type Props = {
  open: boolean;
  onToggle: () => void;
};

/**
 * The calendar's bottom edge: drag it (see `useMonthGestures`) or press it to
 * switch between the month and the selected week.
 */
export function FoldHandle({ open, onToggle }: Props) {
  return (
    <button
      type="button"
      className="flex h-11 w-full items-center justify-center outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset"
      aria-expanded={open}
      aria-label={open ? "Show week" : "Show month"}
      onClick={onToggle}
    >
      <span className="h-1 w-9 rounded-full bg-muted-foreground/50" />
    </button>
  );
}
