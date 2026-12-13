# Mobile design standard

The paged drawers on the board toolbar are the reference for how Aycorn should look and behave on a phone (below 768px, `useIsMobile`):

- **Views drawer:** `app/src/features/views/view-tabs/view-drawer-mobile.tsx`
- **Saved filters drawer:** `app/src/features/saved-filters/saved-filter-bar/saved-filters-drawer.tsx`

Build new mobile surfaces from these pieces, and bring the rest of the app up to them over time. `mobile-drawer-audit.md` lists what still needs converting.

## Sizes

| What | Size | Tailwind |
|---|---|---|
| Anything tappable: rows, buttons, toggles, selects | at least 44px tall | `h-11` / `min-h-11` |
| Icon-only buttons | 44 × 44px | `size-11` (`DRAWER_ICON_BUTTON`) |
| Anything you type into: search, name fields | 48px tall, 16px text | `h-12 text-base` |
| Page header | at least 56px, with 44px Back and actions | `DrawerPageHeader` |
| Row text | 14px (`text-sm`), 16–18px icons | |
| Gaps between rows | 2px (`gap-0.5`); padding around a list is `p-2` | |

16px text in fields matters beyond looks: iOS zooms the page into any field whose text is smaller.

`ExpandableDrawer` applies `DRAWER_TOUCH_SIZING` (`features/drawer-pages/drawer-sizes.ts`) to its whole content. Every shadcn button, select trigger, toggle and input rendered inline in a drawer, including shared desktop components like the condition builder, is raised to these minimums automatically. Popovers opened from inside a drawer are portalled out and keep desktop density. Those popovers are what's left to convert.

## Structure

- **One drawer, many pages.** Flyouts and nested popovers don't fit a phone. A drawer swaps pages in place: a list, then an item's settings, then one setting. Model the current page as a small discriminated union (`{kind: "list"} | {kind: "edit", id}`) owned by the drawer.
- **Stack navigation.** Wrap the pages in `DrawerPageStack` with a `pageKey` and a `depth`. A deeper page slides in from the right over the current one, and Back slides it off. Escape goes back one page and closes the drawer only from the first page.
- **Height.** `ExpandableDrawer` opens at ¾ of the screen, and the user drags it up to full screen. Don't add an expand button. Scrolling regions carry `data-vaul-no-drag`, so scrolling doesn't drag the drawer.
- **Header.** Use `DrawerPageHeader`: Back (except on the first page), the title, and the page's actions at the right. Actions on the page's content as a whole go here, not inline in the page: add one (+), clear all (trash), remove this from the view. Use `DrawerHeaderButton` for them: a ghost icon button at 44px with an accessible label, no primary fill. A clear-all action carries a count badge (`count`) of what it would clear, and is disabled when there's nothing to clear. Text actions (Done) are ghost buttons too. Actions on one item stay on that item's row (a sort rule's ×, a filter's edit button), and a settings page puts its entity's Duplicate and Delete in the header too (Delete still confirms). Actions that need words to be clear (Move up / Move down) stay as stacked `DrawerActionRow`s.

## Building blocks (`app/src/features/drawer-pages/`)

| Component | Use it for | Desktop equivalent |
|---|---|---|
| `DrawerOptionList` | Picking from options: search, then one (check) or several (checkboxes); an `actions` slot for rows like "New saved filter" | `OptionCommandList` / command-based selects |
| `DrawerSelect` | A select or toggle group inside a drawer page: a trigger showing the value that opens a `DrawerOptionList` page over the drawer | `Select`, popover combobox, `ToggleGroup` |
| `DrawerSubPage` | Any popover opened from inside a drawer page (renders nothing in place; the drawer slides the page over, keeping the page underneath mounted) | `Popover` |
| `DrawerOptionRow` | One option row, if you need a custom list | `CommandItem` |
| `DrawerNavRow` | A row that opens a sub-page, showing the current value | A menu item that opens a flyout |
| `DrawerActionRow` | A menu action that needs its label (Move up); `destructive` for red | `DropdownMenuItem` |
| `DrawerPageHeader` | Every page's top bar | — |
| `DrawerHeaderButton` | A header action: ghost icon, 44px, label, optional count badge | an inline "Clear all" / "+ Add" row |
| `DrawerPageStack` | Animating between pages | — |
| `ExpandableDrawer` | The drawer itself, with snap points, touch sizing and the toast guard | `Popover` / `DropdownMenu` |

## Behaviour

- **Controls deep in a shared component** switch to their drawer form with `useDrawerSubPages()`: it's non-null only inside an `ExpandableDrawer` (or another drawer wrapped in `DrawerSubPageHost`, like the mobile task drawer), so desktop keeps its popovers and nothing needs an `isMobile` prop (the condition builder and the task property selectors are the references).
- **A drawer that isn't an `ExpandableDrawer`** hosts sub-pages by wrapping its content in `DrawerSubPageHost` and calling its handle's `closeSubPage()` first on Escape. The host owns the sub-page state; keep it out of the component that renders the pickers, or showing a page re-renders the picker and loops.
- **No toggle groups.** Segmented choices are too wide for a phone: use a `DrawerSelect` ("Match [All ▾] of the following"), with a description on each option.
- **Reorderable lists** use a grip at the row's left (`data-drag-handle`, `touch-action: none`) — only the grip drags, so the list still scrolls.
- **Rows with a secondary action** (a view's settings, a filter's edit) put a 44px ghost icon button at the row's right edge. The row's own tap still does the main thing.
- **Wording.** Say what the phone layout shows: "Move up/Move down", not left/right.
- **Search fields aren't auto-focused**, so the keyboard doesn't cover the list on open. Enter picks the first match, and arrow keys move through rows.
- **Destructive actions** still confirm first (an `AlertDialog`), as on desktop. Undo toasts stay tappable without closing the drawer (`ExpandableDrawer`'s outside-click guard).
- **Truncated text** still gets a tooltip.
- **Keyboard.** Every page is operable with a hardware keyboard: Tab through rows, Escape back.

## Checking a mobile change

Emulate 375 × 812 in the browser pane. Look at the first page at ¾ height and at full screen, and check that the last row is reachable. Go one page deep and back, and confirm nothing is smaller than the sizes above.
