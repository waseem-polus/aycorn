# Mobile: dropdowns that should become drawers

On phones (below the 768px `useIsMobile` breakpoint) the board toolbar's **views switcher** and **saved filters** now open paged bottom drawers instead of dropdowns:

- `features/views/view-tabs/view-drawer-mobile.tsx`: the views list, then the view's settings, then one setting.
- `features/saved-filters/saved-filter-bar/saved-filters-drawer.tsx`: the toggles, then Add, then the editor.

The shared pieces are in `features/drawer-pages/` (`DrawerPageHeader` with Back, and `DrawerNavRow`). In both drawers Escape goes back one page and then closes the drawer.

The surfaces below on a board (a project page or `/upcoming`) still use dropdowns or popovers on mobile. They're in priority order. **Pattern** means the suggested conversion.

## High: board toolbar (used every visit)

| Surface | File | Today | Pattern |
|---|---|---|---|
| **Sort editor** | `features/views/board-toolbar/sort-popover.tsx` → `features/views/sort/sort-editor.tsx` | Popover. The rule editor is `w-[26rem]` and is capped at the viewport width. Each rule has a property `Select`, a direction `Select` and a nested "add rule" popover. | Bottom drawer that reuses `SortEditor`, the same way `ViewSettingPage` does. Turn the inner property/direction `Select`s into drawer pages or a segmented control for direction. |
| **Filter (ad hoc condition builder)** | `features/saved-filters/adhoc-filter/adhoc-filter-popover.tsx` | Popover holding `ConditionBuilder`, with "Save filter" (another popover) | Bottom drawer like the saved-filter editor page. `ConditionBuilder` already works inside a drawer (checked while building the saved-filter drawer). The Save filter step can become a drawer page. |
| **Condition builder pickers** — *mostly done* | `features/task-filters/conditions/condition-builder/` | Property, operator, enum values, Match and the date-range mode now open `DrawerSelect` / `DrawerSubPage` pages when inside a drawer (desktop unchanged). **Left:** the date value editors (`date-ref-editor`, `date-range-value-editor`: calendar + relative builder) and the ⋯ `node-actions-menu` are still popovers/menus. | Move each to a `DrawerSubPage`: the calendar fits a page well; ⋯ becomes `DrawerActionRow`s. |
| **Save filter / Save as new** | `features/saved-filters/save-filter-popover.tsx` (used by `UnsavedChangesAlert`) | Popover with a name input, opened from inside the drawer | Inline name field inside the drawer page, or a drawer page of its own. |
| **View settings: Data source and Saved filters pages** | `features/views/view-menu/saved-filters-flyout.tsx` (add popover), `FilterFlyout` | Shown as drawer pages, but Saved filters still opens an add popover, and Data source uses the condition builder's pickers | Header **Add** button plus a picker page, like the Sort page. (Group by and Sort already have touch-first pages.) |
| **View icon and color picker** | `features/icon-picker/icon-picker-popover.tsx`, `features/color-picker/color-picker.tsx` (from `ViewMenuHeader`) | Popover (the colour picker is a popover inside it) | Drawer page "Icon & color" with a full-width grid. |

## Medium: task rows, board cards and bulk actions

| Surface | File | Today | Pattern |
|---|---|---|---|
| **Bulk actions toolbar** | `features/task/bulk-actions-toolbar.tsx`, `features/upcoming/upcoming-bulk-actions-toolbar.tsx` | Dropdowns for stage, priority, type, assignee, move/copy | A "More" button that opens a drawer listing each action as a `DrawerNavRow`, each leading to a picker page. |
| **Inline property pickers in task rows** | `features/stage/select-task-stage.tsx`, `features/task/properties/select-task-priority.tsx`, `select-task-type.tsx`, `select-checklist.tsx`, `task-assignee.tsx`, `task-planned-dates.tsx` (`components/ui/date-time-picker.tsx`, `date-range-picker.tsx`) | Popover or command list anchored to a small badge | The same responsive-picker primitive as the condition builder: a drawer with a searchable full-width list. Date pickers suit a drawer especially well. |
| **Group by on /upcoming** | `features/upcoming/upcoming-page/group-by-dropdown.tsx` | Dropdown | Check whether this is still reachable on mobile now that grouping lives in the view settings drawer. If it is, it should be a drawer too. |
| **Move / copy task** | `features/task/transfer/move-copy-menu.tsx`, `select-destination-project.tsx` | Dropdown → popover | Drawer page flow (choose an action, then a project). |

## Low: page chrome outside the board

| Surface | File | Today |
|---|---|---|
| Project header "…" menu | `components/project/pageHeader/project-dropdown-menu.tsx` | Dropdown |
| Calendar header filters | `features/calendar/header/filter.tsx`, `user-select.tsx` | Popover and `Select` |
| Task actions menu (task drawer/page header) | `features/task/header/task-actions-menu.tsx` | Dropdown |
| Relationship pickers | `features/task/relationships/select-relationship-*.tsx`, `relationship-task-menu.tsx` | Popover and dropdown |
| Projects page card, folder and create menus | `features/projects/project-card-menu.tsx`, `project-folder-section.tsx`, `create-project-menu.tsx` | Dropdown |

Short action menus (for example the "…" menus) work acceptably as dropdowns. They're listed for completeness. A shadcn-style "action sheet" drawer would make them consistent.

## Suggested shared abstraction

Most of the rows above are "anchored popover on desktop, bottom sheet on mobile". Instead of converting each one by hand, add a `ResponsivePopover` (or `ResponsivePicker`) in `components/ui/`. It would render `Popover` + `PopoverContent` when `!useIsMobile()`, and `Drawer` + `DrawerContent` otherwise, with the same trigger and children. The drawer version would also carry the sonner toast guard and `data-vaul-no-drag`.

The view and saved-filter drawers built here are *paged*, because their flyouts nest. That's the pattern to reach for when a surface has sub-menus. A single-level picker only needs the responsive wrapper.
