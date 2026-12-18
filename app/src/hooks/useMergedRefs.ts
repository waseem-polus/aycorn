import { useCallback, type Ref } from "react";

const attach = <T>(ref: Ref<T> | undefined, node: T) => {
  if (!ref) return () => {};
  if (typeof ref === "function") {
    const cleanup = ref(node);
    return typeof cleanup === "function" ? cleanup : () => void ref(null);
  }
  ref.current = node;
  return () => {
    ref.current = null;
  };
};

/** One ref that feeds two, for an element that a library and a hook both need. */
export function useMergedRefs<T>(first: Ref<T>, second: Ref<T>) {
  return useCallback(
    (node: T | null) => {
      if (node === null) return;
      const detachFirst = attach(first, node);
      const detachSecond = attach(second, node);
      return () => {
        detachFirst();
        detachSecond();
      };
    },
    [first, second],
  );
}
