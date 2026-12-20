import { useState, type Ref } from "react";
import { useHotkey, useFormatForDisplay } from "@tanstack/react-hotkeys";
import { SendHorizontalIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Kbd } from "@/components/ui/kbd";
import { Textarea } from "@/components/ui/textarea";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { useIsMobile } from "@/hooks/useMobile";
import { cn } from "@/lib/utils";
import { DRAWER_ICON_BUTTON } from "@/features/drawer-pages/drawer-sizes";
import { useTaskCommentMutations } from "@/features/task/activity/queries/useTaskCommentMutations";
import { commentHotkey } from "@/features/task/activity/hooks/useTaskCommentShortcut";

const submitHotkey = "Mod+Enter" as const;

/** The comment box pinned above a task's timeline. */
export function CommentComposer({
  taskId,
  ref,
  initialDraft = "",
  onDraftChange,
}: {
  taskId: number;
  ref?: Ref<HTMLTextAreaElement>;
  initialDraft?: string;
  onDraftChange?: (draft: string) => void;
}) {
  const format = useFormatForDisplay();
  // The tooltip trigger takes the button's slot, so the drawer's touch sizing
  // misses it: size it here.
  const isMobile = useIsMobile();
  const { create } = useTaskCommentMutations(taskId);
  const [draft, setDraft] = useState(initialDraft);
  const [element, setElement] = useState<HTMLTextAreaElement | null>(null);

  const changeDraft = (value: string) => {
    setDraft(value);
    onDraftChange?.(value);
  };

  const canSubmit = draft.trim() !== "" && !create.isPending;

  const submit = () => {
    if (!canSubmit) return;
    create.mutate(draft, { onSuccess: () => changeDraft("") });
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
        onChange={(e) => changeDraft(e.target.value)}
        onKeyDown={(e) => e.stopPropagation()}
        placeholder="Add a comment…"
        aria-label={`Add a comment (${format(commentHotkey)})`}
        className={cn(
          "min-h-12 max-h-48 pr-12 resize-none",
          isMobile && "min-h-14 pr-14",
        )}
      />
      <Tooltip>
        <TooltipTrigger asChild>
          <Button
            size="icon"
            className={cn(
              "absolute right-2 bottom-2 size-8",
              isMobile && cn(DRAWER_ICON_BUTTON, "right-1.5 bottom-1.5"),
            )}
            aria-label="Post comment"
            disabled={!canSubmit}
            onClick={submit}
          >
            <SendHorizontalIcon />
          </Button>
        </TooltipTrigger>
        <TooltipContent side="top">
          Post <Kbd>{format(submitHotkey)}</Kbd>
        </TooltipContent>
      </Tooltip>
    </div>
  );
}
