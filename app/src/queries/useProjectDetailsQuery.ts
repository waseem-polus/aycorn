import type { ProjectDetails } from "@/types/types";
import type { WireGroup } from "@/features/task-filters/conditions/condition-types";
import { appendTaskFilterParams } from "@/features/task-filters/task-query-params";
import { useQuery } from "@tanstack/react-query";

export const projectDetailsKey = (
  projectId: number,
  search: string,
  conditions: WireGroup[],
) => ["projectDetails", projectId, search, conditions] as const;

export const fetchProjectDetails = async (
  projectId: number,
  search: string,
  conditions: WireGroup[],
): Promise<ProjectDetails> => {
  const url = new URL(`/api/project/${projectId}`, window.location.origin);
  url.searchParams.set("search", search);
  appendTaskFilterParams(url, conditions);

  const res = await fetch(url.toString());
  if (!res.ok) throw new Error(await res.text());

  return res.json();
};

export function useProjectDetailsQuery(
  projectId: number,
  search: string,
  enabled: boolean,
  /** Condition trees, each ANDed: the view's source and the toggled saved filters. */
  conditions: WireGroup[] = [],
) {
  const { isPending, error, data, isFetching, refetch } = useQuery<ProjectDetails>({
    queryKey: projectDetailsKey(projectId, search, conditions),
    enabled: enabled,
    queryFn: () => fetchProjectDetails(projectId, search, conditions),
  });

  return { isPending, error, data, isFetching, refetch };
}
