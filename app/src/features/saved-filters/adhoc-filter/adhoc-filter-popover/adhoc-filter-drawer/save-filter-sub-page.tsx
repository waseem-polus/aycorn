import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { DrawerSubPage } from "@/features/drawer-pages/drawer-sub-page";

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSave: (name: string) => Promise<void> | void;
};

/** Names the Filter's conditions as a new saved filter, as a page over the drawer: type, Enter (or Save). */
export function SaveFilterSubPage({ open, onOpenChange, onSave }: Props) {
  const [name, setName] = useState("");
  const [saving, setSaving] = useState(false);
  const trimmed = name.trim();

  const submit = async () => {
    if (!trimmed || saving) return;
    setSaving(true);
    await onSave(trimmed);
    setSaving(false);
    setName("");
  };

  return (
    <DrawerSubPage
      open={open}
      onOpenChange={onOpenChange}
      title="Save filter"
      description="Name the conditions to save them as a saved filter on this view."
      actions={
        <Button
          variant="ghost"
          size="sm"
          className="px-3.5"
          disabled={!trimmed || saving}
          onClick={() => void submit()}
        >
          Save
        </Button>
      }
    >
      <form
        className="flex flex-col gap-1.5 p-4"
        data-vaul-no-drag
        onSubmit={(e) => {
          e.preventDefault();
          void submit();
        }}
      >
        <label
          htmlFor="adhoc-filter-name"
          className="text-sm text-muted-foreground"
        >
          Name this filter
        </label>
        <Input
          id="adhoc-filter-name"
          autoFocus
          value={name}
          placeholder="e.g. Blocked this week"
          onChange={(e) => setName(e.target.value)}
          // Typing must not reach app shortcuts.
          onKeyDown={(e) => e.stopPropagation()}
        />
      </form>
    </DrawerSubPage>
  );
}
