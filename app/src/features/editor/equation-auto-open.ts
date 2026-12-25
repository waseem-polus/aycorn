import type { PlateEditor } from "platejs/react";
import { KEYS, type TElement } from "platejs";

const pendingIds = new Set<string>();

/** Marks the equation just inserted at the selection to open its input. */
export const openInsertedEquation = (editor: PlateEditor) => {
  const types = [
    editor.getType(KEYS.equation),
    editor.getType(KEYS.inlineEquation),
  ];
  const entry = editor.api.above<TElement>({ match: { type: types } });
  if (typeof entry?.[0].id === "string") pendingIds.add(entry[0].id);
};

/** True once, for an equation that was just inserted. */
export const takePendingEquation = (id: unknown) =>
  typeof id === "string" && pendingIds.delete(id);
