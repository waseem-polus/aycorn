import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { DrawerSelect } from "@/features/drawer-pages/drawer-select";
import { useDrawerSubPages } from "@/features/drawer-pages/drawer-sub-page-context";
import type { MatchMode } from "@/features/task-filters/conditions/condition-types";

type Props = {
  value: MatchMode;
  onChange: (match: MatchMode) => void;
};

/** "Match [All | Any | None] of the following" — AND, OR, NOR. */
const MATCH_OPTIONS: { key: MatchMode; label: string; description: string }[] =
  [
    { key: "all", label: "All", description: "Every condition must match." },
    {
      key: "any",
      label: "Any",
      description: "At least one condition must match.",
    },
    { key: "none", label: "None", description: "No condition may match." },
  ];

export function MatchToggle({ value, onChange }: Props) {
  const inDrawer = useDrawerSubPages() !== null;

  // On a phone the three-way toggle is too wide: one compact select instead.
  if (inDrawer) {
    return (
      <div className="flex min-w-0 items-center gap-2 text-sm">
        <span>Match</span>
        <DrawerSelect
          title="Match"
          description="Choose how the conditions combine."
          aria-label="Match mode"
          options={MATCH_OPTIONS}
          selected={[value]}
          onSelect={(key) => onChange(key as MatchMode)}
          searchable={false}
          className="px-3"
        >
          {MATCH_OPTIONS.find((o) => o.key === value)?.label}
        </DrawerSelect>
        <span className="truncate text-muted-foreground">of the following</span>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-2 text-sm">
      <span>Match</span>
      <ToggleGroup
        type="single"
        variant="outline"
        size="sm"
        value={value}
        onValueChange={(v) => v && onChange(v as MatchMode)}
        aria-label="Match mode"
      >
        <ToggleGroupItem value="all" className="px-3">
          All
        </ToggleGroupItem>
        <ToggleGroupItem value="any" className="px-3">
          Any
        </ToggleGroupItem>
        <ToggleGroupItem value="none" className="px-3">
          None
        </ToggleGroupItem>
      </ToggleGroup>
      <span className="text-muted-foreground">of the following</span>
    </div>
  );
}
