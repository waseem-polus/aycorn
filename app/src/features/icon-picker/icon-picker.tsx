import { DynamicIcon, type IconName } from "lucide-react/dynamic";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { Button } from "@/components/ui/button";
import { IconPickerPopover } from "@/features/icon-picker/icon-picker-popover";
import { cn } from "@/lib/utils";

type IconPickerProps = {
  value: string;
  onSelect: (iconName: string) => void;
  iconClassName?: string;
};

const FALLBACK_ICON = "circle-dashed";

/** An icon button that opens the icon picker, with no color choice. */
export function IconPicker({ value, onSelect, iconClassName }: IconPickerProps) {
  return (
    <Tooltip>
      <IconPickerPopover
        value={value}
        onSelect={onSelect}
        trigger={
          <TooltipTrigger asChild>
            <Button variant="ghost" size="icon-sm" aria-label="Change icon">
              <DynamicIcon
                name={(value || FALLBACK_ICON) as IconName}
                className={cn("size-4", iconClassName)}
                fallback={() => <span className="size-4" />}
              />
            </Button>
          </TooltipTrigger>
        }
      />
      <TooltipContent>{value || "Pick an icon"}</TooltipContent>
    </Tooltip>
  );
}
