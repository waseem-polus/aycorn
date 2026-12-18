import { useEffect, useRef, useState } from "react";
import { UserIcon, XIcon } from "lucide-react";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "@/components/ui/input-group";

type Props = {
  id: string;
  /** The saved assignee. */
  value: string;
  onSave: (assignee: string) => void;
};

/**
 * The linked task's assignee. Saves on blur and Enter, and also when the page
 * closes: the phone's back gesture leaves without a blur.
 */
export function LinkedTaskAssignee({ id, value, onSave }: Props) {
  const [draft, setDraft] = useState(value);
  const savedRef = useRef(value);

  const save = (next: string) => {
    const assignee = next.trim();
    if (assignee === savedRef.current) return;
    savedRef.current = assignee;
    onSave(assignee);
  };

  const saveDraftRef = useRef(() => {});
  useEffect(() => {
    saveDraftRef.current = () => save(draft);
  });
  useEffect(() => () => saveDraftRef.current(), []);

  return (
    <InputGroup>
      <InputGroupAddon>
        <UserIcon />
      </InputGroupAddon>
      <InputGroupInput
        id={id}
        value={draft}
        placeholder="Assignee"
        className="text-ellipsis"
        onChange={(e) => setDraft(e.target.value)}
        onBlur={() => save(draft)}
        onKeyDown={(e) => {
          if (e.key === "Enter") e.currentTarget.blur();
        }}
      />
      {draft && (
        <InputGroupAddon align="inline-end">
          <InputGroupButton
            size="icon-sm"
            aria-label="Clear assignee"
            onClick={() => {
              setDraft("");
              save("");
            }}
          >
            <XIcon />
          </InputGroupButton>
        </InputGroupAddon>
      )}
    </InputGroup>
  );
}
