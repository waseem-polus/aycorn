import { DndProvider } from "react-dnd";
import { HTML5Backend } from "react-dnd-html5-backend";

/**
 * The single react-dnd provider for every Plate editor's block drag-and-drop.
 *
 * react-dnd allows only one HTML5 backend at a time. With a provider per
 * editor, two editors alive together (a task page remounting while another
 * editor is open, or the drawer over a task page) could each end up creating
 * their own backend and crash with "Cannot have two HTML5 backends at the
 * same time". One app-level provider means one backend, ever. The backend only
 * attaches its listeners while an editor has drag sources registered.
 */
export function EditorDndProvider({ children }: { children: React.ReactNode }) {
  return <DndProvider backend={HTML5Backend}>{children}</DndProvider>;
}
