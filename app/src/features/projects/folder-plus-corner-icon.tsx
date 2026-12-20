import { createLucideIcon } from "lucide-react";

/** Lucide's `folder-plus-corner`, which the installed version predates. */
export const FolderPlusCornerIcon = createLucideIcon("folder-plus-corner", [
  ["path", { d: "M16 17h6", key: "h" }],
  ["path", { d: "M19 14v6", key: "v" }],
  [
    "path",
    {
      d: "M22 11.354V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2h9.354",
      key: "folder",
    },
  ],
]);
