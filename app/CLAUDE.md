# Aycorn Frontend — Agent Instructions

Loaded when working in `app/`. Read alongside the root [`CLAUDE.md`](../CLAUDE.md) (cross-cutting rules, the Bulk Actions contract, the edit-in-place / create-empty UX philosophy).

---

## Project Structure

```
src/
  components/     # legacy shared components (migrating away from this)
  features/       # preferred — organize files by the feature that uses them
  hooks/          # global hooks used across multiple features
  utils/          # global utils used across multiple features
  queries/        # global TanStack Query hooks (grouped by feature)
```

**Migration direction:** New code goes in `src/features/<feature-name>/`. As existing hooks, utils, and queries become clearly feature-specific, migrate them there. Keep things in the global directories only if they're genuinely shared across features.

---

## React & TypeScript Rules

- **Functional components only.** No class components.
- **No barrel files** (`index.ts` re-exports). Import directly from the source file.
- **Always use `@/` path aliases** — never relative paths in `.ts`/`.tsx` files.
  - ✅ `import { useProjects } from "@/hooks/useProjects"`
  - ❌ `import { useProjects } from "../../hooks/useProjects"`
- Prefer `type` over `interface` for all type definitions.
- **Never use `any`.** If a type is unknown, use `unknown` and narrow it.
- No Zod or runtime validation — keep it simple.

---

## State Management

- **Client state** lives in React Contexts. Don't introduce Zustand, Redux, or other state libraries.
- **Server state** is fetched via TanStack Query. Queries are grouped into hooks by feature (e.g., `useTaskQueries`, `useProjectQueries`).
- **Always wait for server confirmation** before updating UI — no optimistic updates. **Two carve-outs:**
  1. drag-reorder / drag-move (dnd-kit): Reordering must feel instant, so update local order on drop, fire the mutation, and **revert to server state on error**. This applies to single and bulk drag (see `stage-list.tsx`).
  2. Toggle switches for boolean/membership state: the animation is what makes a toggle feel responsive, so update local state immediately and revert on error.
- **TanStack queries and mutations must live in a dedicated hook file** under `queries/` (or the feature's `queries/` folder). Never write `useQuery` / `useMutation` inline in a component. Components consume the hook; the hook owns the URL, the cache key, and the invalidations. This keeps fetch logic out of the render tree and makes it reusable across components.

---

## Keyboard Shortcuts

- **All keyboard shortcuts use TanStack Hotkeys** (`@tanstack/react-hotkeys`: `useHotkey` / `useHotkeys`) with its hotkey-string format (`Mod+K`, `Alt+Shift+1`). No hand-rolled `keydown` listeners or `e.altKey`/`e.metaKey` checks for shortcuts. Scope element-local keys with the `target` option.
- **All shortcut hints use TanStack's `useFormatForDisplay`** (so `Mod`/`Alt` render per OS: ⌘/Ctrl, ⌥/Alt) inside the shadcn `Kbd` / `KbdGroup` (`@/components/ui/kbd`). Never hard-code "Alt+…" strings or `<Kbd>Alt</Kbd>`.
- Define a hotkey string once and use it for both the binding and the hint so they can't drift (see `viewHotkey` in `features/views/hooks/useViewShortcuts.ts`).

---

## Styling & Components

- Use **Tailwind CSS** for all styling. No CSS modules, no styled-components.
- If **shadcn/ui** has a component for something, use it — don't write a custom component from scratch.
- **Adding shadcn components** — always use the shadcn CLI (`npx shadcn@latest add <component>`) to install. It writes the component file into `src/components/ui/` and installs the right peer deps. Don't `npm install` the radix package by hand or hand-author the wrapper file.
- Loading states and empty states are handled per-component. If a shared pattern becomes obvious (e.g., a skeleton wrapper used in 3+ places), flag it as a refactor opportunity but don't abstract prematurely.
- **Truncated text always gets a tooltip.** Whenever text is truncated (via `truncate` or `line-clamp-*`), wrap it in a `<Tooltip>` that shows the full text. Only render the `<TooltipContent>` when there's actually content to show.
- **Frontend error handling:** show a toast notification on any failed action. Don't silently swallow errors.

---

## Frontend Gotcha: portal'd dialogs/menus bubble through the React tree

Radix primitives (`AlertDialog`, `DropdownMenu`, etc., via shadcn) render their content through a **portal** — it's elsewhere in the DOM, but React **synthetic events still bubble through the React component tree**, not the DOM tree.

Consequence: a dialog/menu rendered as a child of a click-to-navigate `Card` (or any element with an `onClick`) will fire that parent handler when the user clicks *inside the dialog*. This bit the workflow cards (clicking "Delete" in the confirm dialog navigated to the workflow page).

Fix: render the dialog/menu as a **sibling** of the clickable container, not a descendant of it (lift it out and use a fragment). This pattern recurs here because cards navigate on click and commonly contain a menu + confirm dialog.

---

## Code Style

- **File length:** Aim for short-to-moderate. If a file is getting long, split it by purpose (not just by line count).
- **One component per file.** Each component lives in its own file. If a component has dependent / child components, put them in a directory named after the parent (without the extension) alongside the parent file. Example: `projects-data-table.tsx` lives next to a `table/` directory that contains its child components like `sortable-header.tsx` and `project-row-actions.tsx`.
- **Function declaration style.** Components are declared with `function Name() {}`. Every other function — event handlers, helpers, and anything else defined inside a component or module — uses `const name = () => {}`. This makes components visually distinct from the handlers and helpers around them.
- **Naming:** Clear and descriptive. One word is great if it's unambiguous; use more words if needed for clarity. Never sacrifice clarity for brevity.
- **Abstraction:** Accept some repetition to keep readability. Abstract into hooks wherever it makes sense — hooks are the primary abstraction mechanism on the frontend.
- **Dependencies:**
  - Small things → write it yourself.
  - Bigger things (calendar, rich text, etc.) → prefer a shadcn-style owned copy in the codebase over a runtime library dependency.
  - Last resort → a library (used for things like DnD that are complex and edge-case-heavy).

---

## Drag & DnD Patterns

### Desktop whole-card / mobile handle-only

For card-like surfaces that are dnd-kit-draggable, use this split:
- **Desktop:** the whole card is the drag target. Apply dnd-kit's pointer listeners (everything except `onTouchStart`) to the card's outer element.
- **Mobile:** only a grip handle is draggable. Pull `onTouchStart` out of the listeners and put it on a `<button data-drag-handle="" style={{ touchAction: "none" }}>` that is `hidden pointer-coarse:flex`. The rest of the card is not a drag surface on touch.

```tsx
const { onTouchStart, ...pointerListeners } = (listeners ?? {}) as {
  onTouchStart?: React.TouchEventHandler;
} & Record<string, (e: React.SyntheticEvent) => void>;
```

`kanban-item.tsx` and `task-type-card.tsx` are the references.

### Click-to-edit coexisting with drag

Do **not** use `onPointerDown` stop-propagation on editable areas inside a draggable card to prevent accidental drags. Instead, rely on dnd-kit's `activationConstraint: { distance: 4 }` on the `PointerSensor`. A short click (pointer-down + pointer-up without moving 4 px) focuses the editable naturally. A drag only activates after 4 px of movement. Stop-propagation on `onPointerDown` would break drag-from-title, which should work.

Do keep `onKeyDown` stop-propagation on editable containers so app-level keyboard shortcuts don't fire while the user is typing.

Add `cursor-text` to the `EditableHeader` className when it lives inside a `cursor-grab` container — otherwise the grab cursor cascades in and the text cursor never appears on hover.

### When to always-render `EditableHeader` vs. render conditionally

- **Leaf cards** (clicking the card does nothing, or only opens an inline edit): always render `EditableHeader` directly. The component handles its own placeholder via CSS and has its own hover styling. No need to swap between a static `<span>` and an editable — the conditional swap loses the placeholder and hover affordance.
- **Navigation cards** (clicking the card navigates somewhere, like `workflow-card.tsx`): render `EditableHeader` conditionally, only when `isEditing` is true. When the card navigates on click, the primary click action is navigation — always-on contenteditable would intercept clicks and prevent navigation.

---

## Feature Notes

### Views & filters (`features/views/`, `features/saved-filters/`, `features/task-filters/`)

A board (a project page or `/upcoming`) filters tasks in three layers, all ANDed server-side:

1. **The view** (`board_view`): user-defined tabs (`view-tabs.tsx`), each with a layout type, a grouping, and a **data source** condition tree edited in the view menu (`view-menu.tsx`: name and icon, Layout, Group by, Sort, Data source, Saved filters flyouts; opened by a tab's right-click or the toolbar's settings button) and auto-saved (debounced). The URL carries `?view=<id>`; anything else falls back to the first view. `view-groupings.ts` is the single registry of which layouts/groupings the UI offers per board — widen it as renderers land.
2. **Saved filters** (`useBoardSavedFilters(board, view)`): named, reusable filters **pinned to a view** as chips that **stack** as toggles (Alt+1…9, Alt+0 clears). Pins are per view (`saved_filter_pin.view`; each pin carries its view's board and name), edited from the bar (`[+]`, chip menu, drag) and the view menu's **Saved filters** flyout (add / remove / reorder via `PUT /api/view/{id}/filters`). Toggles are per **board** (`aycorn.<scope>.activeFilters`): a filter on in one view is on in every view of the board that pins it, and only the current view's pinned filters apply. A toggle is dropped only once the filter is pinned to none of the board's views. Unsaved edits are local drafts in one map (`aycorn.<scope>.drafts`) committed via Save / Save as new / Discard from the chip's edit popover. Saved filters are always condition trees (definition v3). They are managed on the `/filters` page, which shows pins read-only ("N views").
3. **The Filter popover** (`useAdhocConditions`, `AdhocFilterPopover`): the toolbar's unsaved condition tree, remembered **per view** (`aycorn.<board>.view.<id>.conditions`). "Save filter" turns it into a saved filter pinned to the current view. The filter row (Sort, Filter, chips) is shown or hidden by the toggle next to search (`aycorn.board.filterRow`).

**Mobile:** `docs/mobile-design-standard.md` is the standard for every mobile surface (touch sizes: 44px taps, 48px fields; paged drawers; header actions) — follow it and the drawers it points to. The view switcher and the saved filter bar become paged bottom drawers (`view-tabs/view-drawer-mobile.tsx`, `saved-filter-bar/saved-filters-drawer.tsx`) — a list, then a settings/editor page, then one setting — built from `features/drawer-pages/`. Flyouts don't nest on a phone, so mobile surfaces with sub-menus swap pages in one drawer (Escape goes back) rather than opening popovers. Wrap a drawer's pages in `DrawerPageStack` (pass a `pageKey` and `depth`) so moving between them slides like a navigation stack — deeper pushes in from the right, back pops off. Remaining dropdowns to convert are tracked in `docs/mobile-drawer-audit.md`. Selectors inside drawers use `DrawerOptionList` (`features/drawer-pages/`), the mobile counterpart of `OptionCommandList`: same `options`/`groups`/`selected`/`onSelect` shape, search, `mode` single (check) or multiple (checkboxes). Reach for it (or `DrawerSelect`, its trigger + page wrapper) instead of a popover, `Select` or toggle group on mobile; a control inside a drawer page opens its own page over the drawer with `DrawerSubPage` and detects the drawer with `useDrawerSubPages()` (the condition builder's pickers and the task property selectors in the mobile task drawer do this). A drawer that isn't an `ExpandableDrawer` gets sub-pages by wrapping its content in `DrawerSubPageHost`.

Vocabulary: **Filter** = the unsaved popover; **saved filter** = named and reusable, optionally pinned; **conditions** = a tree's rules. Don't call saved filters "quick filters".

`useBoardFilter(board, view)` combines 2 and 3 (`saved`, `adhocConditions`, `conditionWires`); pages add the view's source (`useViewSourceWire`) and pass every tree to `appendTaskFilterParams`, which sends one `conditions` param per tree. Search is separate: client state in `useTaskSearch`, sent as `search` only by the project query.

Rendering by grouping: `features/views/grouping/task-grouping.ts` (`buildGroups`) buckets any task list for grouped lists (shared `GroupHeader`, collapsed state per view via `useCollapsedGroups`). Boards build columns with `buildBoardColumns` (`features/views/board/board-columns.tsx`) — each column carries the `changes` a drop (or a task created in it) applies, plus a `rejects` guard (e.g. a stage from another workflow on the cross-project `/upcoming` board). `KanbanBoard` is the one board renderer for both surfaces; adding a board grouping = a column builder here + the registry + the server's `viewTypes`.

Calendars (Month/Week) are grouped by a date: the view's `GroupBy` becomes the `CalendarHost`'s `dateField` (`features/calendar/date-field.ts`). Every calendar date read goes through `getTaskStartDate` / `getTaskEndDate(task, dateField)` — never read `TimePlannedStart` directly in a calendar view. Planned is a start→end span; created/modified/completed are 30-minute point events. Only planned calendars are `reschedulable` (drag, resize, day/slot create); the others are read-only but tasks still open. Wrappers use `splitCalendarEvents`, which drops tasks lacking the date. Create affordances come from the host (`renderDayCreate`, `renderSlotCreate`), so `/upcoming`, which supplies neither, never creates into the wrong project.

### Task Types (`features/task-types/`)

Task types belong to categories (`TaskTypeCategory`). The global task types page (`/task-types`) renders a collapsible, reorderable category section per category, each containing a card grid. Task type ordering within categories is deferred.

**Every task type is usable on every task in every project.** There is no per-project enablement — creating a type on `/task-types` makes it immediately available everywhere. Category is the only grouping, and `select-task-type.tsx` renders one `CommandGroup` per category so the picker stays scannable as the list grows. `task_type.category` is nullable, so that selector also renders an "Uncategorized" group; the task types page does not, and silently hides such types.

Two query hooks look similar but answer different questions:
- `useTaskTypesQuery()` — every type, globally. This is what a picker should use.
- `useProjectTaskTypesQuery(projectId)` — only the types that a task in that project *already uses*. Availability is not project-scoped, so this exists purely to keep the project's type **filters** from listing options that match nothing.

`Task.Type` is an object in the client cache but a numeric column on the wire. Bulk changes travel as `Partial<Task>` (so optimistic patches stay well-shaped) and are converted at the fetch boundary by `toWireChanges` in `features/task/shared/shared-task-type.ts`, which also exports `sharedTaskType` for the by-ID mixed-selection check both bulk toolbars need.
