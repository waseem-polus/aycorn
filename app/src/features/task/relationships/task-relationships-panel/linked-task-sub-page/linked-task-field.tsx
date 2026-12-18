import type { ReactNode } from "react";
import { Label } from "@/components/ui/label";

/**
 * One part of the linked task page under its label. With `htmlFor` the label
 * belongs to an input; without it, it heads something read-only.
 */
export function LinkedTaskField({
  label,
  htmlFor,
  children,
}: {
  label: string;
  htmlFor?: string;
  children: ReactNode;
}) {
  return (
    <div className="flex min-w-0 flex-col gap-2">
      {htmlFor ? (
        <Label htmlFor={htmlFor} className="text-muted-foreground">
          {label}
        </Label>
      ) : (
        <h3 className="text-sm leading-none font-medium text-muted-foreground">
          {label}
        </h3>
      )}
      {children}
    </div>
  );
}
