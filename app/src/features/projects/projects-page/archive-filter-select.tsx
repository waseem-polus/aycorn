import { useState } from "react";
import { ArchiveIcon, ChevronDownIcon, CircleDotIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { DrawerOptionList } from "@/features/drawer-pages/drawer-option-list";
import { DrawerPageHeader } from "@/features/drawer-pages/drawer-page-header";
import { ExpandableDrawer } from "@/features/drawer-pages/expandable-drawer";
import { useIsMobile } from "@/hooks/useMobile";

export type ArchiveFilter = "open" | "archived";

const OPTIONS = [
  {
    value: "open",
    label: "Open",
    description: "Projects you're working on",
    Icon: CircleDotIcon,
  },
  {
    value: "archived",
    label: "Archived",
    description: "Projects you've put away",
    Icon: ArchiveIcon,
  },
] as const;

type Props = {
  value: ArchiveFilter;
  onChange: (value: ArchiveFilter) => void;
};

/** Switches the projects page between open and archived: a select, or on a phone a button opening a drawer. */
export function ArchiveFilterSelect({ value, onChange }: Props) {
  const isMobile = useIsMobile();
  const [open, setOpen] = useState(false);

  if (!isMobile) {
    return (
      <Select value={value} onValueChange={(v) => onChange(v as ArchiveFilter)}>
        <SelectTrigger aria-label="Show projects" className="w-32">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {OPTIONS.map(({ value, label, Icon }) => (
            <SelectItem key={value} value={value}>
              <Icon />
              {label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    );
  }

  const current = OPTIONS.find((o) => o.value === value)!;

  return (
    <>
      <Button
        variant="outline"
        // A fixed width, so switching doesn't resize the search field.
        className="h-12 w-31 justify-between gap-1.5 px-2.5"
        aria-label={`Showing ${current.label.toLowerCase()} projects`}
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={() => setOpen(true)}
      >
        <span className="flex items-center gap-1.5">
          <current.Icon />
          {current.label}
        </span>
        <ChevronDownIcon className="text-muted-foreground" />
      </Button>
      <ExpandableDrawer open={open} onOpenChange={setOpen}>
        <DrawerPageHeader
          title="Show projects"
          description="Show open or archived projects."
        />
        <DrawerOptionList
          label="Show projects"
          searchable={false}
          options={OPTIONS.map(({ value, label, description, Icon }) => ({
            key: value,
            label,
            description,
            lead: <Icon />,
          }))}
          selected={[value]}
          onSelect={(key) => {
            setOpen(false);
            onChange(key as ArchiveFilter);
          }}
        />
      </ExpandableDrawer>
    </>
  );
}
