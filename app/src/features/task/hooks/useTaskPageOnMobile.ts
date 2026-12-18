import { useCallback, useRef } from "react";
import { useNavigate } from "@tanstack/react-router";
import { useIsMobile } from "@/hooks/useMobile";

/**
 * For the create flows: on a phone a new task opens on its own page, like any
 * other task there, instead of in the create drawer.
 *
 * Wrap the create in `claimCreate` / `releaseCreate`: without a drawer opening
 * over the button, a double tap would otherwise create two tasks.
 */
export function useTaskPageOnMobile() {
  const isMobile = useIsMobile();
  const navigate = useNavigate();

  // Held until the page changes and unmounts this, not just while saving: the
  // save can finish between the two taps.
  const claimed = useRef(false);

  /** False when a tap already started a create, which this one should leave to it. */
  const claimCreate = useCallback(() => {
    if (!isMobile) return true;
    if (claimed.current) return false;
    claimed.current = true;
    return true;
  }, [isMobile]);

  /** Lets the user try again after a failed create. */
  const releaseCreate = useCallback(() => {
    claimed.current = false;
  }, []);

  const openTaskPage = useCallback(
    (taskId: number) =>
      navigate({ to: "/task/$taskId", params: { taskId: String(taskId) } }),
    [navigate],
  );

  return { isMobile, openTaskPage, claimCreate, releaseCreate };
}
