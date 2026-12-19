import { useEffect, useRef, useState } from "react";
import { Check } from "lucide-react";
import {
  STAGE_COLORS,
  stageSwatchClass,
  stageSwatchTextClass,
} from "@/features/stage/stage-palette";
import { cn } from "@/lib/utils";

const COLS = 6;
/** Fewer on a phone, so each swatch has room for its name. */
const TOUCH_COLS = 3;

type ColorGridProps = {
  value: string;
  onSelect: (color: string) => void;
  /** For a drawer page: large swatches that share the width, each with its name in it. */
  touch?: boolean;
};

export function ColorGrid({ value, onSelect, touch = false }: ColorGridProps) {
  const cols = touch ? TOUCH_COLS : COLS;
  const initialIndex = () => {
    const i = STAGE_COLORS.indexOf(value as (typeof STAGE_COLORS)[number]);
    return i >= 0 ? i : 0;
  };

  const [activeIndex, setActiveIndex] = useState(initialIndex);
  const [hovered, setHovered] = useState<string | null>(null);
  const buttonsRef = useRef<(HTMLButtonElement | null)[]>([]);

  useEffect(() => {
    const start = initialIndex();
    setActiveIndex(start);
    // No scrolling: in a drawer the page is still sliding in, and it would jump.
    requestAnimationFrame(() =>
      buttonsRef.current[start]?.focus({ preventScroll: true }),
    );
    // Only run on mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const moveTo = (index: number) => {
    setActiveIndex(index);
    buttonsRef.current[index]?.focus();
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    const last = STAGE_COLORS.length - 1;
    switch (e.key) {
      case "ArrowRight":
        e.preventDefault();
        moveTo(Math.min(activeIndex + 1, last));
        break;
      case "ArrowLeft":
        e.preventDefault();
        moveTo(Math.max(activeIndex - 1, 0));
        break;
      case "ArrowDown":
        e.preventDefault();
        moveTo(Math.min(activeIndex + cols, last));
        break;
      case "ArrowUp":
        e.preventDefault();
        moveTo(Math.max(activeIndex - cols, 0));
        break;
    }
  };

  const footerLabel = hovered ?? STAGE_COLORS[activeIndex] ?? "";

  return (
    <div>
      <div
        className={cn(
          "grid",
          touch ? "grid-cols-3 gap-2" : "grid-cols-6 gap-1",
        )}
        onKeyDown={handleKeyDown}
        onMouseLeave={() => setHovered(null)}
      >
        {STAGE_COLORS.map((color, index) => {
          const selected = color === value;
          return (
            <button
              key={color}
              ref={(el) => {
                buttonsRef.current[index] = el;
              }}
              type="button"
              aria-label={color}
              aria-pressed={selected}
              tabIndex={index === activeIndex ? 0 : -1}
              onClick={() => onSelect(color)}
              onMouseEnter={() => setHovered(color)}
              className={cn(
                touch
                  ? "h-14 w-full gap-1.5 text-sm capitalize"
                  : "size-8",
                "flex items-center justify-center rounded-md outline-none ring-offset-2 ring-offset-popover focus-visible:ring-2 focus-visible:ring-ring",
                stageSwatchClass(color),
                touch && stageSwatchTextClass(color),
                // Ringed whether or not it's focused; focus only thickens it.
                touch &&
                  selected &&
                  "font-semibold ring-3 ring-foreground focus-visible:ring-4 focus-visible:ring-foreground",
              )}
            >
              {selected && (
                <Check
                  className={cn(
                    touch ? "size-5 stroke-3" : "size-4 text-white drop-shadow",
                  )}
                />
              )}
              {touch && (
                // Softer than the swatch; less so in light mode, where the swatches are darker.
                <span className={cn(!selected && "opacity-85 dark:opacity-65")}>
                  {color}
                </span>
              )}
            </button>
          );
        })}
      </div>
      {!touch && (
        <div className="mt-1 h-6 truncate border-t px-1 pt-1.5 text-xs text-muted-foreground">
          {footerLabel || " "}
        </div>
      )}
    </div>
  );
}
