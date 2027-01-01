/** Long enough for a slow request; the stand-in field is gone either way. */
const GIVE_UP_MS = 5000;

/**
 * iOS only raises the keyboard for a focus made during a tap. When the field to
 * type in appears later (after a request and a page change), call this in the
 * tap: a hidden input takes the keyboard, and the real field inherits it when
 * it's focused. Does nothing without a touch screen. Returns a release for when
 * no field is coming.
 */
export function holdKeyboard() {
  if (!window.matchMedia("(pointer: coarse)").matches) return () => {};

  const input = document.createElement("input");
  input.setAttribute("aria-hidden", "true");
  input.tabIndex = -1;
  // 16px text, or iOS zooms the page on focus.
  input.className =
    "pointer-events-none fixed top-0 left-0 size-px text-base opacity-0";
  const release = () => input.remove();
  input.addEventListener("blur", release);
  document.body.appendChild(input);
  input.focus({ preventScroll: true });
  window.setTimeout(release, GIVE_UP_MS);
  return release;
}
