import { Search, XIcon } from "lucide-react";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "@/components/ui/input-group";

export type BoardSearchProps = {
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  /** Results shown, or null while they're being fetched. */
  count: number | null;
  /** What's being searched, singular. */
  noun?: string;
};

type Props = BoardSearchProps & {
  ref?: React.Ref<HTMLInputElement>;
  onFocus?: () => void;
  onBlur?: () => void;
  /** Adds a ✕ after the count. */
  onClose?: () => void;
};

/** A page's search field, with the number of results shown. Boards search tasks. */
export function BoardSearch({
  value,
  onChange,
  placeholder,
  count,
  noun = "task",
  ref,
  onFocus,
  onBlur,
  onClose,
}: Props) {
  return (
    <InputGroup className="flex-1">
      <InputGroupAddon>
        <Search className="text-muted-foreground" />
      </InputGroupAddon>
      <InputGroupInput
        ref={ref}
        aria-label={`Search ${noun}s`}
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onFocus={onFocus}
        onBlur={onBlur}
        onKeyDown={(e) => {
          if (e.key === "Escape") onClose?.();
        }}
      />
      <InputGroupAddon align="inline-end">
        {count === null ? "…" : `${count} ${count === 1 ? noun : `${noun}s`}`}
        {onClose && (
          <InputGroupButton
            size="icon-xs"
            aria-label="Clear search"
            onClick={onClose}
          >
            <XIcon />
          </InputGroupButton>
        )}
      </InputGroupAddon>
    </InputGroup>
  );
}
