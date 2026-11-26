import { useRef, useState } from "react";
import { useHotkeys } from "@tanstack/react-hotkeys";
import { MoreHorizontalIcon, PencilIcon, Trash2Icon } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Textarea } from "@/components/ui/textarea";
import { RelativeTimeWithTooltip } from "@/components/relative-time-with-tooltip";
import { DeleteCommentDialog } from "@/features/task/activity/task-activity/delete-comment-dialog";
import { useTaskCommentMutations } from "@/features/task/activity/queries/useTaskCommentMutations";
import type { TaskComment } from "@/features/task/activity/types";

/**
 * A comment on the timeline. Click the text (or Edit) to edit it in place:
 * blur or Mod+Enter saves, Escape cancels. Clearing the text and saving
 * leaves it unchanged — deleting goes through the confirm dialog.
 */
export function CommentCard({ comment }: { comment: TaskComment }) {
  const { update, remove } = useTaskCommentMutations(comment.Task);
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(comment.Body);
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const [textarea, setTextarea] = useState<HTMLTextAreaElement | null>(null);
  const cancelled = useRef(false);

  const startEditing = () => {
    setDraft(comment.Body);
    cancelled.current = false;
    setEditing(true);
  };

  const save = () => {
    setEditing(false);
    if (cancelled.current) return;
    const body = draft.trim();
    if (body === "" || body === comment.Body) return;
    update.mutate({ id: comment.ID, body });
  };

  useHotkeys(
    [
      { hotkey: "Mod+Enter", callback: () => textarea?.blur() },
      {
        hotkey: "Escape",
        callback: () => {
          cancelled.current = true;
          textarea?.blur();
        },
      },
    ],
    {
      target: textarea,
      enabled: editing && textarea !== null,
      ignoreInputs: false,
      // The textarea stops keydown propagation; capture runs before that.
      capture: true,
    },
  );

  const edited = comment.TimeModified !== comment.TimeCreated;

  return (
    <>
      <li className="group rounded-lg border bg-card px-3 py-2.5 my-1.5">
        <div className="flex items-center gap-2">
          <RelativeTimeWithTooltip
            date={comment.TimeCreated}
            className="text-xs"
          />
          {edited && (
            <span className="text-xs text-muted-foreground">(edited)</span>
          )}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="ml-auto size-6 text-muted-foreground opacity-0 group-hover:opacity-100 focus-visible:opacity-100 data-[state=open]:opacity-100"
                aria-label="Comment actions"
              >
                <MoreHorizontalIcon />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onSelect={startEditing}>
                <PencilIcon />
                Edit
              </DropdownMenuItem>
              <DropdownMenuItem
                variant="destructive"
                onSelect={() => setConfirmingDelete(true)}
              >
                <Trash2Icon />
                Delete
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
        {editing ? (
          <Textarea
            ref={setTextarea}
            autoFocus
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onBlur={save}
            onKeyDown={(e) => e.stopPropagation()}
            onFocus={(e) => {
              const end = e.currentTarget.value.length;
              e.currentTarget.setSelectionRange(end, end);
            }}
            aria-label="Edit comment"
            className="mt-1.5 min-h-10"
          />
        ) : (
          <button
            type="button"
            onClick={startEditing}
            className="mt-1 block w-full text-left text-sm whitespace-pre-wrap break-words rounded-sm cursor-text focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
            aria-label="Edit comment"
          >
            {comment.Body}
          </button>
        )}
      </li>
      <DeleteCommentDialog
        open={confirmingDelete}
        onOpenChange={setConfirmingDelete}
        onConfirm={() => remove.mutate(comment.ID)}
      />
    </>
  );
}
