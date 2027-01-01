import { useNavigate } from "@tanstack/react-router";
import { toast } from "sonner";
import { useAllProjectsMutation } from "@/queries/useAllProjectsMutation";
import { holdKeyboard } from "@/utils/hold-keyboard";

/**
 * Creates an empty project with the given workflow, optionally opening it with
 * its name ready to type. Call `create` from the tap itself (see `holdKeyboard`).
 */
export const useCreateProject = ({
  folderId,
  onCreated,
  navigateOnCreate = false,
}: {
  folderId?: number;
  onCreated?: (id: number) => void;
  navigateOnCreate?: boolean;
} = {}) => {
  const navigate = useNavigate();
  const { createProject } = useAllProjectsMutation();

  const create = (workflowId: number) => {
    const releaseKeyboard = navigateOnCreate ? holdKeyboard() : undefined;
    createProject.mutate(
      { workflowId, folder: folderId },
      {
        onSuccess: (id) => {
          onCreated?.(id);
          if (navigateOnCreate) {
            navigate({
              to: "/project/$projectId",
              params: { projectId: String(id) },
              search: { new: true },
            });
          }
        },
        onError: (err) => {
          releaseKeyboard?.();
          toast.error(err.message || "Failed to create project.");
        },
      },
    );
  };

  return { create, isPending: createProject.isPending };
};
