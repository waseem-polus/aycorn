import type { RefObject } from "react";
import type { Hotkey } from "@tanstack/hotkeys";
import { useHotkey } from "@tanstack/react-hotkeys";
import { MessageSquarePlusIcon } from "lucide-react";
import { useRegisterCommands } from "@/features/command-palette/hooks/useRegisterCommands";

/** Focuses the task page's comment box. Also drives its hint. */
export const commentHotkey = "Mod+Alt+M" as Hotkey;

/**
 * Binds the comment hotkey and lists "Add comment" in the palette. `reveal`
 * opens the panel on its Activity tab; the composer is focused once it has
 * rendered (the collapsed panel is inert, the mobile sheet mounts lazily).
 */
export const useTaskCommentShortcut = ({
  composerRef,
  reveal,
}: {
  composerRef: RefObject<HTMLTextAreaElement | null>;
  reveal: () => void;
}) => {
  const focusComposer = () => {
    reveal();
    // Retry for a few frames while the panel opens or the sheet mounts.
    let frames = 0;
    const tryFocus = () => {
      const composer = composerRef.current;
      composer?.focus();
      if (document.activeElement !== composer && frames++ < 20) {
        requestAnimationFrame(tryFocus);
      }
    };
    requestAnimationFrame(tryFocus);
  };

  useHotkey(commentHotkey, focusComposer);

  useRegisterCommands([
    {
      id: "task.comment.add",
      title: "Add comment",
      group: "Task",
      icon: MessageSquarePlusIcon,
      keywords: ["comment", "note", "activity", "discuss"],
      hotkey: commentHotkey,
      run: focusComposer,
    },
  ]);
};
