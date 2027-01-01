# Mobile design standard

The paged drawers on the board toolbar are the reference for how Aycorn should look and behave on a phone (below 768px, `useIsMobile`):

- **Views drawer:** `app/src/features/views/view-tabs/view-drawer-mobile.tsx`
- **Saved filters drawer:** `app/src/features/saved-filters/saved-filter-bar/saved-filters-drawer.tsx`

Build new mobile surfaces from these pieces, and bring the rest of the app up to them over time. `mobile-drawer-audit.md` lists what still needs converting.

## What "mobile friendly" means in Aycorn

A feature is mobile friendly when, at 375px wide:

1. **Every tap target is at least 44px** and every field 48px with 16px text (see Sizes). Nothing is smaller than that, however dense the desktop version is.
2. **Nothing opens a popover, dropdown or flyout** that a drawer could replace. Pickers, editors and menus become pages in a bottom drawer that slide in from the right.
3. **Actions on a page's content sit in its header** as ghost icon buttons, not as rows inside it.
4. **Desktop is unchanged.** Mobile is a branch, not a compromise: the same component picks its drawer form on a phone and keeps its popover on desktop.
5. **It's checked at 375 × 812**, and at a desktop width for regressions.

New features get this by default: build pickers with `DrawerSelect`/`DrawerSubPage` and the sizes below from the start, instead of converting later.

### When asked for "bigger" on mobile

"Bigger" means **up to the touch sizes**, not by some ratio of the desktop size:

| Element | Mobile size |
|---|---|
| Icon buttons (headers, row actions, the ⋯ trigger) | 44 × 44px (`size-11` / `DRAWER_ICON_BUTTON`), icon 16–20px |
| Buttons, select triggers, rows, menu items | at least 44px tall, 16px text in menus |
| Fields | 48px tall, 16px text |
| Dropdown triggers inside a widget (a calendar's month and year) | 44px tall, 16px text |
| Grids such as a calendar | fill the page width, capped (calendar cells ≤ 56px) |

If something is already at these sizes and still feels small, the next step is 48px targets and 20px icons. Say so rather than going further silently.

## Sizes

| What | Size | Tailwind |
|---|---|---|
| Anything tappable: rows, buttons, toggles, selects | at least 44px tall | `h-11` / `min-h-11` |
| Icon-only buttons | 44 × 44px | `size-11` (`DRAWER_ICON_BUTTON`) |
| Anything you type into: search, name fields | 48px tall, 16px text | `h-12 text-base` |
| Page header | at least 56px, with 44px Back and actions | `DrawerPageHeader` |
| Row text | 14px (`text-sm`), 16–18px icons | |
| Menu rows (a dropdown kept on mobile) | 44px, 16px text, 20px icons | `MENU_TOUCH_SIZING` |
| Gaps between rows | 2px (`gap-0.5`); padding around a list is `p-2` | |

16px text in fields matters beyond looks: iOS zooms the page into any field whose text is smaller.

`ExpandableDrawer` applies `DRAWER_TOUCH_SIZING` (`features/drawer-pages/drawer-sizes.ts`) to its whole content, and every sub-page gets it too. Every shadcn button, select trigger, toggle and input rendered inline in a drawer, including shared desktop components like the condition builder, is raised to these minimums automatically. A drawer that isn't an `ExpandableDrawer` (the task drawer) applies `DRAWER_TOUCH_SIZING` itself on mobile to the parts with controls. Popovers opened from inside a drawer are portalled out and keep desktop density. Those popovers are what's left to convert.

## Structure

- **One drawer, many pages.** Flyouts and nested popovers don't fit a phone. A drawer swaps pages in place: a list, then an item's settings, then one setting. Model the current page as a small discriminated union (`{kind: "list"} | {kind: "edit", id}`) owned by the drawer.
- **Stack navigation.** Wrap the pages in `DrawerPageStack` with a `pageKey` and a `depth`. A deeper page slides in from the right over the current one, and Back slides it off. Escape goes back one page and closes the drawer only from the first page.
- **Height.** `ExpandableDrawer` opens at ¾ of the screen, and the user drags it up to full screen. Don't add an expand button. `fitContent` is for action sheets; a drawer opened from a button at the top of the screen keeps the ¾ height even for two choices, so the eye doesn't jump to the bottom (the projects page's New). Scrolling regions carry `data-vaul-no-drag`, so scrolling doesn't drag the drawer.
- **Header.** Use `DrawerPageHeader`: Back (except on the first page), the title, and the page's actions at the right. Actions on the page's content as a whole go here, not inline in the page: add one (+), clear all (trash), remove this from the view. Use `DrawerHeaderButton` for them: a ghost icon button at 44px with an accessible label, no primary fill. A clear-all action carries a count badge (`count`) of what it would clear, and is disabled when there's nothing to clear. Text actions (Done) are ghost buttons too. Actions on one item stay on that item's row (a sort rule's ×, a filter's edit button), and a settings page puts its entity's Duplicate and Delete in the header too (Delete still confirms). Actions that need words to be clear (Move up / Move down) stay as stacked `DrawerActionRow`s.

## Building blocks (`app/src/features/drawer-pages/`)

| Component | Use it for | Desktop equivalent |
|---|---|---|
| `DrawerOptionList` | Picking from options: search, then one (check) or several (checkboxes); `onCreate` offers "Create "…"" for a search that matches nothing (a new checklist) | `OptionCommandList` / command-based selects |
| `DrawerSelect` | A select or toggle group inside a drawer page: a trigger showing the value that opens a `DrawerOptionList` page over the drawer | `Select`, popover combobox, `ToggleGroup` |
| `DrawerSubPage` | Any popover opened from inside a drawer page (renders nothing in place; the drawer slides the page over, keeping the page underneath mounted) | `Popover` |
| `DrawerOptionRow` | One option row, if you need a custom list | `CommandItem` |
| `DrawerNavRow` | A row that opens a sub-page, showing the current value | A menu item that opens a flyout |
| `DrawerActionRow` | A menu action that needs its label (Move up); `destructive` for red | `DropdownMenuItem` |
| `DrawerPageHeader` | Every page's top bar | — |
| `DrawerHeaderButton` | A header action: ghost icon, 44px, label, optional count badge | an inline "Clear all" / "+ Add" row |
| `DrawerPageStack` | Animating between pages | — |
| `ExpandableDrawer` | The drawer itself, with snap points, touch sizing and the toast guard | `Popover` / `DropdownMenu` |
| `DrawerSubPageHost` | Lets another drawer (the task drawer) host `DrawerSubPage`s | — |
| `TOOLBAR_TOUCH_SIZING` | A row of page controls outside a drawer: the board toolbar, the project header (apply only when `useIsMobile()`) | — |
| `MENU_TOUCH_SIZING` | A `DropdownMenuContent` that stays a menu on mobile (apply only when `useIsMobile()`) | — |

## Behaviour

- **Controls deep in a shared component** switch to their drawer form with `useDrawerSubPages()`: it's non-null only inside an `ExpandableDrawer` (or another drawer wrapped in `DrawerSubPageHost`, like the mobile task drawer), so desktop keeps its popovers and nothing needs an `isMobile` prop (the condition builder and the task property selectors are the references).
- **A drawer that isn't an `ExpandableDrawer`** hosts sub-pages by wrapping its content in `DrawerSubPageHost` and calling its handle's `closeSubPage()` first on Escape. The host owns the sub-page state; keep it out of the component that renders the pickers, or showing a page re-renders the picker and loops.
- **Triggers point where the page comes from.** A trigger that opens a page over the drawer (`DrawerSelect`) shows a right chevron, not a down one. Desktop popovers keep the down chevron.
- **Tasks open on their page, not in a drawer.** A drawer would cover the list anyway, and Back wouldn't close it. `useTaskDrawer().openTask` handles this: the side drawer on desktop, the task page on a phone. New tasks open there too (`useTaskPageOnMobile`). The exception is a task linked to the one you're on: it opens as a page over the Links sheet (`linked-task-sub-page.tsx`), with its main properties editable and the rest read-only.
- **Coming Back finds the page as it was.** State that would reset when a page is left goes in `useHistoryEntryState` (a board's search, the calendar's month), and a list's scroll container gets `useRestoredScroll` (`app/src/features/navigation/`). Both belong to the history entry, so opening the page anew still starts fresh.
- **The phone's back gesture steps back through the task sheet** before leaving the page. The sheet's state lives in browser history (`useTaskSheet`), and a `DrawerSubPage` with its own entry passes `inHistory`. Pickers have no entry; a `useBlocker` closes them instead. Other drawers don't do this yet.
- **Save on leaving a page.** The back gesture fires no blur, so text fields also save when they unmount (`useCommitOnLeave`, `linked-task-assignee.tsx`).
- **Pickers that edit a draft commit on leaving.** Back, Escape and Done all save, as closing the desktop popover does. Clear in the header commits immediately. The date page is the reference (`components/ui/date-range-picker.tsx`).
- **Use the width.** A page with a fixed-size widget (a calendar) scales it to the page, with a cap, instead of leaving it centred at desktop size. The date page sets the calendar's `--cell-size` from a container query.
- **Menus that stay menus** (the task ⋯ menu) use `MENU_TOUCH_SIZING` and have **no submenus**: on a phone a flyout opens off screen, so flatten it into plain items ("Copy as Markdown", "Copy as plain text"). A menu with many actions or a sub-flow (move to project) should become a drawer instead; see the audit.
- **Non-paged surfaces count too.** The task drawer's header buttons and its properties box follow the same sizes, even though they aren't drawer pages.
- **Page header.** 56px tall (`--header-height`), with 44px ghost buttons. Search and then the sidebar button sit at the right. The breadcrumb trail (`components/page/mobile-breadcrumb.tsx`) becomes one of two things. A built-in page shows its sidebar icon and name; don't repeat the name in the content. Its description goes to `PageHeader`'s `description` prop, which desktop shows behind an ⓘ after the crumb and a phone keeps for screen readers. A page below another (its breadcrumb has a parent: an open task, project or workflow, a project's settings) shows the page the user came from, with its icon, and the whole label is Back (`mobile-back-link.tsx`); opened directly, it names the parent. Such a page names itself in its content, with an editable title or `PageTitle`.
- **Sidebar.** Stays a side sheet, not a bottom drawer. `SIDEBAR_TOUCH_SIZING` (`components/ui/sidebar.tsx`) gives everything in it 48px rows and 44px actions.
- **Screen corners.** Anything pinned to the bottom edge keeps clear of rounded corners and the home indicator: `pb-[max(1.5rem,env(safe-area-inset-bottom))]` for a list. Don't rely on `env()` alone; it's 0 on many phones.
- **No toggle groups.** Segmented choices are too wide for a phone: use a `DrawerSelect` ("Match [All ▾] of the following"), with a description on each option.
- **Reorderable lists** use a grip at the row's left (`data-drag-handle`, `touch-action: none`) — only the grip drags, so the list still scrolls.
- **Reordering in a drawer.** On a page whose main job isn't ordering and whose items are large (the projects page), the page shows no grips. **Reorder** in a ⋯ sheet opens a ¾ drawer of compact rows, grips at the **right** edge (within thumb reach), with Done in the header (`features/projects/projects-page/reorder-drawer.tsx`). The page and its controls don't change.
- **Dragging across columns.** A board shows one column on a phone, so dragging a card swaps the board for a vertical list of the columns it can drop on (`features/views/board/kanban-board/drop-bucket-list.tsx`). The card shrinks to a name above the finger, and a toast says where it went, with **Show** to scroll there. Releasing outside the list cancels.
- **Rows with a secondary action** (a view's settings, a filter's edit) put a 44px ghost icon button at the row's right edge. The row's own tap still does the main thing.
- **Wording.** Say what the phone layout shows: "Move up/Move down", not left/right.
- **Search fields aren't auto-focused**, so the keyboard doesn't cover the list on open. Enter picks the first match, and arrow keys move through rows.
- **Destructive actions** still confirm first (an `AlertDialog`), as on desktop. Undo toasts stay tappable without closing the drawer (`ExpandableDrawer`'s outside-click guard).
- **Truncated text** still gets a tooltip.
- **Keyboard.** Every page is operable with a hardware keyboard: Tab through rows, Escape back.

## Checking a mobile change

Emulate 375 × 812 in the browser pane. Look at the first page at ¾ height and at full screen, and check that the last row is reachable. Go one page deep and back, and confirm nothing is smaller than the sizes above.

- **Measure, don't eyeball.** Read the rendered size (`getBoundingClientRect`). A shared minimum (`min-h-11`, `min-w-11`) can silently override a component's own size: the calendar's days stayed at 44px until its root went full width.
- **Check desktop too**, at an explicit 1280 × 800. The browser pane is often narrower than 768px, which `useIsMobile` treats as a phone.
- **Wait for the slide.** Pages animate in, and a tap during the slide lands on the wrong spot.
- **Test both ways out** of anything that saves on leaving: Back and Escape.
