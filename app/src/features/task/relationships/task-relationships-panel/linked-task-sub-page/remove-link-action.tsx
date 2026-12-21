import { useContext, useState } from "react";
import { UnlinkIcon } from "lucide-react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { TaskContext } from "@/contexts/task/TaskContext";
import { DrawerHeaderButton } from "@/features/drawer-pages/drawer-header-button";
import { useDeleteTaskRelationshipMutation } from "@/features/task/relationships/queries/useDeleteTaskRelationshipMutation";
import type { TaskRelationship } from "@/types/types";

type Props = {
  relationship: TaskRelationship;
  onRemoved: () => void;
};

/** A header button that unlinks the task, after a confirm. The task itself stays. */
export function RemoveLinkAction({ relationship, onRemoved }: Props) {
  const [confirming, setConfirming] = useState(false);
  const deleteLink = useDeleteTaskRelationshipMutation();
  const { state: currentTask } = useContext(TaskContext);
  const task = relationship.Other;

  return (
    <>
      <DrawerHeaderButton
        icon={<UnlinkIcon />}
        label="Remove link"
        disabled={deleteLink.isPending}
        onClick={() => setConfirming(true)}
      />
      <AlertDialog open={confirming} onOpenChange={setConfirming}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="break-words">
              Remove the link to "{task.Name || "Untitled Task"}"?
            </AlertDialogTitle>
            <AlertDialogDescription>
              Only the link is removed. The task itself stays.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              onClick={() =>
                deleteLink.mutate(
                  {
                    relationshipId: relationship.ID,
                    taskId: currentTask.ID,
                    otherTaskId: task.ID,
                  },
                  { onSuccess: onRemoved },
                )
              }
            >
              Remove
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
