import {
  CircleCheckIcon,
  InfoIcon,
  Loader2Icon,
  OctagonXIcon,
  TriangleAlertIcon,
} from "lucide-react"
import { useTheme } from "next-themes"
import { Toaster as Sonner, type ToasterProps } from "sonner"

const Toaster = ({ ...props }: ToasterProps) => {
  const { theme = "system" } = useTheme()

  return (
    <Sonner
      theme={theme as ToasterProps["theme"]}
      // Modal dialogs and drawers set pointer-events: none on <body>; keep
      // toasts clickable over them so an Undo action still works.
      className="toaster group pointer-events-auto"
      icons={{
        success: <CircleCheckIcon className="size-4" />,
        info: <InfoIcon className="size-4" />,
        warning: <TriangleAlertIcon className="size-4" />,
        error: <OctagonXIcon className="size-4" />,
        loading: <Loader2Icon className="size-4 animate-spin" />,
      }}
      style={
        {
          "--normal-bg": "var(--popover)",
          "--normal-text": "var(--popover-foreground)",
          "--normal-border": "var(--border)",
          "--border-radius": "var(--radius)",
        } as React.CSSProperties
      }
      // A toast's action (Undo, Show) is a touch target on a phone. Important,
      // because sonner's own button styles are more specific.
      toastOptions={{
        classNames: {
          actionButton:
            "justify-center! max-md:h-11! max-md:min-w-16! max-md:px-4! max-md:text-sm!",
        },
      }}
      {...props}
    />
  )
}

export { Toaster }
