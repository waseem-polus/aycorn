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

## Mobile

"Mobile friendly" / "mobile responsive" in Aycorn has a specific meaning; `docs/mobile-design-standard.md` is the full standard. Every new UI feature meets it when it ships. Below 768px (`useIsMobile`):

- **Touch sizes.** Taps are at least **44px** (`size-11` / `min-h-11`, `DRAWER_ICON_BUTTON`). Fields are **48px with 16px text** (smaller text makes iOS zoom). When the user asks for something "bigger" on mobile, that means up to these sizes, not a percentage bump. Past them, the next step is 48px targets and 20px icons; say so rather than going further silently.
- **Drawers, not popovers.** Pickers, editors and menus become pages in a bottom drawer that slide in from the right, never nested popovers or flyouts. Build from `features/drawer-pages/`:
  - `ExpandableDrawer` is the drawer itself.
  - `DrawerPageStack` holds the pages: a list, then a settings page, then one setting. Escape goes back.
  - `DrawerSelect` / `DrawerOptionList` replace `Select`, comboboxes and toggle groups. Their triggers show a right chevron.
  - `DrawerSubPage` opens any popover's content as a page.
- **Shared controls detect the drawer** with `useDrawerSubPages()`: it's non-null only inside a drawer (`ExpandableDrawer`, or one wrapped in `DrawerSubPageHost` like the task drawer). They then render their drawer form, so desktop keeps its popover and nothing needs an `isMobile` prop. The references are the condition builder's pickers, the task property selectors and `DateRangePicker`. Keep a `DrawerSubPageHost`'s state out of the component that renders the pickers, or showing a page loops.
- **Tasks open on their page, not in the drawer** (`useTaskDrawer().openTask` picks per device), except linked tasks, which open over the Links sheet. Anything a list would lose by being left uses `useHistoryEntryState` / `useRestoredScroll` (`features/navigation/`).
- **Header actions.** Actions on a page's content as a whole (add, clear all, duplicate, delete) go in `DrawerPageHeader` as `DrawerHeaderButton`s: ghost, 44px. A clear action carries a count badge of what it clears. Per-item actions stay on rows; worded actions (Move up) stay as `DrawerActionRow`s.
- **Drafts commit on leaving.** A picker that edits a draft saves on Back, Escape and Done alike; Clear commits immediately.
- **Use the width.** Fixed-size widgets (a calendar) scale to the page, capped.
- **Menus kept as menus** get `MENU_TOUCH_SIZING` (only when `useIsMobile()`) and no submenus: flatten them, since flyouts open off screen.
- **Desktop is unchanged.** Mobile is a branch; check both. Verify at 375 × 812, then at an explicit 1280 × 800, because the browser pane is often under 768px. Measure rendered sizes rather than eyeballing, since shared minimums can override a component's own size.

Remaining popovers and dropdowns to convert are tracked in `docs/mobile-drawer-audit.md`.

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
3. **The Filter popover** (`useAdhocConditions`, `AdhocFilterPopover`): the toolbar's unsaved condition tree, remembered **per view** (`aycorn.<board>.view.<id>.conditions`). "Save filter" turns it into a saved filter pinned to the current view. The filter row (Sort, Filter, chips) is shown or hidden by the filter toggle (`aycorn.board.filterRow`).

**Mobile:** the view switcher and the saved filter bar become paged bottom drawers (`view-tabs/view-drawer-mobile.tsx`, `saved-filter-bar/saved-filters-drawer.tsx`) — a list, then a settings/editor page, then one setting — and the toolbar's Sort and Filter open drawers too. These are the reference drawers for the Mobile section above.

Vocabulary: **Filter** = the unsaved popover; **saved filter** = named and reusable, optionally pinned; **conditions** = a tree's rules. Don't call saved filters "quick filters".

`useBoardFilter(board, view)` combines 2 and 3 (`saved`, `adhocConditions`, `conditionWires`); pages add the view's source (`useViewSourceWire`) and pass every tree to `appendTaskFilterParams`, which sends one `conditions` param per tree. Search is separate: client state in `useTaskSearch`, sent as `search` only by the project query.

Rendering by grouping: `features/views/grouping/task-grouping.ts` (`buildGroups`) buckets any task list for grouped lists (shared `GroupHeader`, collapsed state per view via `useCollapsedGroups`). Boards build columns with `buildBoardColumns` (`features/views/board/board-columns.tsx`) — each column carries the `changes` a drop (or a task created in it) applies, plus a `rejects` guard (e.g. a stage from another workflow on the cross-project `/upcoming` board). `KanbanBoard` is the one board renderer for both surfaces; adding a board grouping = a column builder here + the registry + the server's `viewTypes`.

Calendars (Month/Week) are grouped by a date: the view's `GroupBy` becomes the `CalendarHost`'s `dateField` (`features/calendar/date-field.ts`). Every calendar date read goes through `getTaskStartDate` / `getTaskEndDate(task, dateField)` — never read `TimePlannedStart` directly in a calendar view. Planned is a start→end span; created/modified/completed are 30-minute point events. Only planned calendars are `reschedulable` (drag, resize, day/slot create); the others are read-only but tasks still open. Wrappers use `splitCalendarEvents`, which drops tasks lacking the date. Create affordances come from the host (`renderDayCreate`, `renderSlotCreate`), so `/upcoming`, which supplies neither, never creates into the wrong project.

On a phone the month view is its own layout (`monthView/mobile-month.tsx`): a grid of task type icons over the selected day's task list. The calendar is pinned and only the list scrolls; dragging folds the month to a week (`mobile-month/use-month-gestures.ts`), where the arrows and swipes step by week. The toolbar is identical in every view on a phone: view switcher, search button, filter row toggle and actions, then the search field while open (`useCollapsibleSearch`), then the filter row — put view-specific controls below the filter row. Because it lists tasks, it honours the view's sort there (`sortApplies(type, isMobile)`).

### Task Types (`features/task-types/`)

Task types belong to categories (`TaskTypeCategory`). The global task types page (`/task-types`) renders a collapsible, reorderable category section per category, each containing a card grid. Task type ordering within categories is deferred.

**Every task type is usable on every task in every project.** There is no per-project enablement — creating a type on `/task-types` makes it immediately available everywhere. Category is the only grouping, and `select-task-type.tsx` renders one `CommandGroup` per category so the picker stays scannable as the list grows. `task_type.category` is nullable, so that selector also renders an "Uncategorized" group; the task types page does not, and silently hides such types.

Two query hooks look similar but answer different questions:
- `useTaskTypesQuery()` — every type, globally. This is what a picker should use.
- `useProjectTaskTypesQuery(projectId)` — only the types that a task in that project *already uses*. Availability is not project-scoped, so this exists purely to keep the project's type **filters** from listing options that match nothing.

`Task.Type` is an object in the client cache but a numeric column on the wire. Bulk changes travel as `Partial<Task>` (so optimistic patches stay well-shaped) and are converted at the fetch boundary by `toWireChanges` in `features/task/shared/shared-task-type.ts`, which also exports `sharedTaskType` for the by-ID mixed-selection check both bulk toolbars need.
