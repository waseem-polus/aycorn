import { ChevronRightIcon, TrashIcon } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { DrawerHeaderButton } from "@/features/drawer-pages/drawer-header-button";
import { DrawerOptionList } from "@/features/drawer-pages/drawer-option-list";
import { DrawerSubPage } from "@/features/drawer-pages/drawer-sub-page";
import {
  allSourceOptions,
  type OptionSource,
} from "@/features/task-filters/option-groups";
import { cn } from "@/lib/utils";

type Props = {
  source: OptionSource;
  plural: string;
  selected: (string | number)[];
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onChange: (ids: (string | number)[]) => void;
};

/**
 * The mobile value picker: the chosen values as chips in one full-width
 * field, which opens a searchable checkbox list as a page over the drawer.
 * Values are removed by unticking them there (chip × buttons are too small
 * to tap).
 */
export function EnumValueEditorDrawer({
  source,
  plural,
  selected,
  open,
  onOpenChange,
  onChange,
}: Props) {
  const options = allSourceOptions(source);
  const title = plural.charAt(0).toUpperCase() + plural.slice(1);

  const toggle = (key: string | number) => {
    onChange(
      selected.includes(key)
        ? selected.filter((k) => k !== key)
        : [...selected, key],
    );
  };

  return (
    <>
      <button
        type="button"
        aria-label={`Choose ${plural}`}
        className="flex min-h-12 w-full items-center gap-2 rounded-md border bg-background py-1.5 pr-3 pl-3 text-left shadow-xs outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50 dark:bg-input/30"
        onClick={() => onOpenChange(true)}
      >
        <div className="flex min-w-0 flex-1 flex-wrap gap-1">
          {selected.length === 0 && (
            <span className="text-sm text-muted-foreground">
              Choose {plural}…
            </span>
          )}
          {selected.map((key) => {
            const option = options.find((o) => o.key === key);
            // Values from another board (or deleted) still apply and match nothing here.
            const label = option?.label ?? "Not on this board";
            return (
              <Badge
                key={key}
                variant={option ? "secondary" : "outline"}
                className={cn(
                  "gap-1 py-1 text-sm",
                  !option && "border-dashed font-normal text-muted-foreground",
                )}
              >
                {option?.lead}
                <Tooltip>
                  <TooltipTrigger asChild>
                    <span className="max-w-40 truncate">{label}</span>
                  </TooltipTrigger>
                  <TooltipContent>{label}</TooltipContent>
                </Tooltip>
              </Badge>
            );
          })}
        </div>
        <ChevronRightIcon className="size-4 shrink-0 opacity-50" />
      </button>

      <DrawerSubPage
        open={open}
        onOpenChange={onOpenChange}
        title={title}
        description={`Pick the ${plural} the condition matches.`}
        actions={
          <>
            <DrawerHeaderButton
              label={`Clear ${plural}`}
              icon={<TrashIcon />}
              count={selected.length}
              disabled={selected.length === 0}
              onClick={() => onChange([])}
            />
            <Button
              variant="ghost"
              size="sm"
              className="px-3.5"
              onClick={() => onOpenChange(false)}
            >
              Done
            </Button>
          </>
        }
      >
        <DrawerOptionList
          label={title}
          options={source.options}
          groups={source.groups}
          selected={selected}
          onSelect={toggle}
          mode="multiple"
          searchPlaceholder={`Search ${plural}…`}
          emptyMessage={`No ${plural} to choose from.`}
        />
      </DrawerSubPage>
    </>
  );
}
