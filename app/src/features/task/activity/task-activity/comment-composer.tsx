import { useState, type Ref } from "react";
import { useHotkey, useFormatForDisplay } from "@tanstack/react-hotkeys";
import { ArrowUpIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Kbd } from "@/components/ui/kbd";
import { Textarea } from "@/components/ui/textarea";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { useTaskCommentMutations } from "@/features/task/activity/queries/useTaskCommentMutations";
import { commentHotkey } from "@/features/task/activity/hooks/useTaskCommentShortcut";

const submitHotkey = "Mod+Enter" as const;

/** The comment box pinned to the bottom of the task panel. */
export function CommentComposer({
  taskId,
  ref,
}: {
  taskId: number;
  ref: Ref<HTMLTextAreaElement>;
}) {
  const format = useFormatForDisplay();
  const { create } = useTaskCommentMutations(taskId);
  const [draft, setDraft] = useState("");
  const [element, setElement] = useState<HTMLTextAreaElement | null>(null);

  const canSubmit = draft.trim() !== "" && !create.isPending;

  const submit = () => {
    if (!canSubmit) return;
    create.mutate(draft, { onSuccess: () => setDraft("") });
  };

  useHotkey(submitHotkey, submit, {
    target: element,
    enabled: element !== null,
    ignoreInputs: false,
    // The textarea stops keydown propagation so app shortcuts don't fire while
    // typing; capture runs before that.
    capture: true,
  });

  const setRefs = (node: HTMLTextAreaElement | null) => {
    setElement(node);
    if (typeof ref === "function") ref(node);
    else if (ref) ref.current = node;
  };

  return (
    <div className="relative">
      <Textarea
        ref={setRefs}
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        onKeyDown={(e) => e.stopPropagation()}
        placeholder="Add a comment…"
        aria-label={`Add a comment (${format(commentHotkey)})`}
        className="min-h-12 max-h-48 pr-12 resize-none"
      />
      <Tooltip>
        <TooltipTrigger asChild>
          <Button
            size="icon"
            className="absolute right-2 bottom-2 size-8"
            aria-label="Post comment"
            disabled={!canSubmit}
            onClick={submit}
          >
            <ArrowUpIcon />
          </Button>
        </TooltipTrigger>
        <TooltipContent side="top">
          Post <Kbd>{format(submitHotkey)}</Kbd>
        </TooltipContent>
      </Tooltip>
    </div>
  );
}
