# Mobile: dropdowns that should become drawers

On phones (below the 768px `useIsMobile` breakpoint) the board toolbar's **views switcher** and **saved filters** now open paged bottom drawers instead of dropdowns:

- `features/views/view-tabs/view-drawer-mobile.tsx`: the views list, then the view's settings, then one setting.
- `features/saved-filters/saved-filter-bar/saved-filters-drawer.tsx`: the toggles, then Add, then the editor.

The shared pieces are in `features/drawer-pages/` (`DrawerPageHeader` with Back, and `DrawerNavRow`). In both drawers Escape goes back one page and then closes the drawer.

The surfaces below on a board (a project page or `/upcoming`) still use dropdowns or popovers on mobile. They're in priority order. **Pattern** means the suggested conversion.

## High: board toolbar (used every visit)

| Surface | File | Today | Pattern |
|---|---|---|---|
| **Sort editor** — *done* | `features/views/board-toolbar/sort-popover.tsx` | On mobile the toolbar's Sort opens a drawer with the view drawer's `SortSettingPage`. | — |
| **Filter (ad hoc condition builder)** — *done* | `features/saved-filters/adhoc-filter/adhoc-filter-popover.tsx` | On mobile it's `AdhocFilterDrawer`: Clear and Save filter in the header, Save names the filter on a `DrawerSubPage`; opened empty, it starts on a new condition's property picker. | — |
| **Condition builder pickers** — *mostly done* | `features/task-filters/conditions/condition-builder/` | Property, operator, enum values, Match and the date-range mode now open `DrawerSelect` / `DrawerSubPage` pages when inside a drawer (desktop unchanged). **Left:** the date value editors (`date-ref-editor`, `date-range-value-editor`: calendar + relative builder) and the ⋯ `node-actions-menu` are still popovers/menus. | Move each to a `DrawerSubPage`: the calendar fits a page well; ⋯ becomes `DrawerActionRow`s. |
| **Save as new** (saved-filter editor) | `features/saved-filters/save-filter-popover.tsx` (still used by `UnsavedChangesAlert`; the ad hoc Filter drawer has its own `SaveFilterSubPage`) | Popover with a name input, opened from inside the drawer | Inline name field inside the drawer page, or a drawer page of its own. |
| **Icon pickers** — *done* | `features/icon-picker/icon-picker-popover.tsx`, `features/color-picker/color-picker.tsx` | On a phone every icon picker (project, project card menu, stage, task type, task link, view, bulk toolbars) opens `IconPickerDrawer`: its own drawer, or a page over the drawer it's in (view settings). Its color choice is a header swatch that opens a page. **Left:** the bulk toolbars' separate Color button is still a popover. | Open the touch `ColorGrid` in a drawer. |

## Medium: task rows, board cards and bulk actions

| Surface | File | Today | Pattern |
|---|---|---|---|
| **Bulk actions toolbar** | `features/task/bulk-actions-toolbar.tsx`, `features/upcoming/upcoming-bulk-actions-toolbar.tsx` | Dropdowns for stage, priority, type, assignee, move/copy | A "More" button that opens a drawer listing each action as a `DrawerNavRow`, each leading to a picker page. |
| **Task property pickers** — *done in the task drawer and the task page's details sheet* | `features/stage/select-task-stage.tsx`, `features/task/properties/select-task-priority.tsx`, `select-task-type.tsx`, `select-checklist.tsx`, `components/ui/date-range-picker.tsx` | In the mobile task drawer and the task page's mobile details sheet (`task-side-panel.tsx`; both host sub-pages via `DrawerSubPageHost`) Priority, Type, Stage and Checklist open `DrawerSelect` pages, and Checklist offers "Create" from its search. Date opens a page with a touch-sized calendar and the time switches, with Clear and Done in the header; Back, Escape and Done save. **Left:** the same pickers used elsewhere (task rows, bulk toolbars) are popovers wherever there's no drawer around them. | — |
| **Group by on /upcoming** | `features/upcoming/upcoming-page/group-by-dropdown.tsx` | Dropdown | Check whether this is still reachable on mobile now that grouping lives in the view settings drawer. If it is, it should be a drawer too. |
| **Move / copy task** | `features/task/transfer/move-copy-menu.tsx`, `select-destination-project.tsx` | Dropdown → popover | Drawer page flow (choose an action, then a project). |

## Low: page chrome outside the board

| Surface | File | Today |
|---|---|---|
| Project header "…" menu — *done* | `components/project/pageHeader/project-dropdown-menu.tsx` | On a phone ⋯ opens `ProjectActionsSheet`, an `ExpandableDrawer` of `DrawerActionRow`s. |
| Calendar header filters | `features/calendar/header/filter.tsx`, `user-select.tsx` | Popover and `Select` |
| Task actions menu (task drawer/page header) — *done* | `features/task/header/task-actions-menu.tsx` | On a phone ⋯ opens `TaskActionsSheet`: `DrawerActionRow`s in an `ExpandableDrawer`, nested (`nested` prop, vaul's `NestedRoot`) when opened from the task drawer. **Left:** the Copy/Move to project and Duplicate dialogs it opens are still dialogs. |
| Relationship pickers — *pickers done inside a drawer* | `features/task/relationships/select-relationship-*.tsx`, `relationship-task-menu.tsx` | Inside a drawer, the link type and task pickers open `DrawerOptionList` pages. On a phone a linked task's page replaces `relationship-task-menu.tsx` (the row's right-click menu). |
| Projects page card, folder and create menus — *done* | `features/projects/project-card.tsx`, `project-folder-section.tsx`, `create-project-menu.tsx`, `projects-page/` | On a phone each ⋯ opens an action sheet (`ProjectCardActionsSheet`, `FolderActionsSheet`), the workflow picker is `WorkflowPickerDrawer`, and Open/Archived and the New button's chevron open drawers. |

Short action menus (for example the "…" menus) work acceptably as dropdowns. They're listed for completeness. A shadcn-style "action sheet" drawer would make them consistent.

## Suggested shared abstraction

Most of the rows above are "anchored popover on desktop, bottom sheet on mobile". Instead of converting each one by hand, add a `ResponsivePopover` (or `ResponsivePicker`) in `components/ui/`. It would render `Popover` + `PopoverContent` when `!useIsMobile()`, and `Drawer` + `DrawerContent` otherwise, with the same trigger and children. The drawer version would also carry the sonner toast guard and `data-vaul-no-drag`.

The view and saved-filter drawers built here are *paged*, because their flyouts nest. That's the pattern to reach for when a surface has sub-menus. A single-level picker only needs the responsive wrapper.
