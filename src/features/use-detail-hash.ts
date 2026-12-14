import {
  useEffect,
  useEffectEvent,
  useLayoutEffect,
  useRef,
  type KeyboardEvent,
  type MouseEvent,
  type SyntheticEvent,
} from "react";
import { hasOpenDialog } from "./dom";

export type HashFragment = `#${string}`;
export type FallbackHash = HashFragment | "";

export function isHashFragment(value: string): value is HashFragment {
  return value.startsWith("#") && value.length > 1;
}

export function plainClick(event: MouseEvent) {
  return event.button === 0 && !event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey;
}

// Native dialogs make the page inert but some browsers still tab into the
// address bar at either end. Wrap those two exits without taking editing keys.
function keepFocus(event: KeyboardEvent<HTMLDialogElement>) {
  if (event.key !== "Tab" || event.defaultPrevented) return;
  const targets = Array.from(
    event.currentTarget.querySelectorAll<HTMLElement>(
      "button, a[href], input, select, textarea, summary, [tabindex], [contenteditable]",
    ),
  ).filter(
    (item) =>
      item.tabIndex >= 0 &&
      !item.matches(":disabled") &&
      // Chrome can report layout boxes for links hidden by a closed disclosure.
      (!item.closest("details:not([open])") || item.matches("summary")) &&
      item.getClientRects().length,
  );
  const first = targets[0];
  const last = targets.at(-1);
  const exit = event.shiftKey ? first : last;
  if (event.target === exit) {
    event.preventDefault();
    (event.shiftKey ? last : first)?.focus();
  }
}

interface ReturnPoint {
  opener: string;
  offset: number;
  width: number;
  height: number;
}

interface Detail {
  select: (hash: string) => void;
  openerId: string | undefined;
  fallbackHash: FallbackHash;
  anchorId?: string;
  fallbackFocusId?: string;
}

// Push only when entering from a control. Browsing within the dialog replaces
// that entry, so Back and Forward always retain the original return point.
export function useDetailHash({
  select,
  openerId,
  fallbackHash,
  anchorId,
  fallbackFocusId,
}: Detail) {
  const dialog = useRef<HTMLDialogElement>(null);
  const origin = useRef<ReturnPoint | null>(null);
  const read = useEffectEvent(() => select(location.hash));
  useEffect(() => {
    const follow = () => read();
    follow();
    window.addEventListener("popstate", follow);
    window.addEventListener("hashchange", follow);
    return () => {
      window.removeEventListener("popstate", follow);
      window.removeEventListener("hashchange", follow);
    };
  }, []);

  useLayoutEffect(() => {
    const panel = dialog.current;
    if (openerId && panel) {
      if (!panel.open) {
        const point: ReturnPoint | undefined = history.state?.detailReturn;
        origin.current = point ?? { opener: openerId, offset: 0, width: 0, height: 0 };
        if (!point && anchorId)
          document.getElementById(anchorId)?.scrollIntoView({ behavior: "instant" });
        panel.showModal();
        panel.scrollTop = 0;
      }
      return undefined;
    }

    const point = origin.current;
    if (!point) return undefined;
    origin.current = null;
    panel?.close();
    // Wait for the browser's own scroll restoration after popstate.
    const frame = requestAnimationFrame(() => {
      if (hasOpenDialog()) return;
      const control = document.getElementById(point.opener);
      if (!control) {
        if (fallbackFocusId) document.getElementById(fallbackFocusId)?.focus();
        return;
      }
      if (point.width === innerWidth && point.height === innerHeight) {
        // Earlier sections may have reflowed while the panel was open.
        window.scrollBy({
          top: control.getBoundingClientRect().top - point.offset,
          behavior: "instant",
        });
      } else if (anchorId) {
        document.getElementById(anchorId)?.scrollIntoView({ behavior: "instant" });
        control.scrollIntoView({ block: "nearest", behavior: "instant" });
      } else {
        control.scrollIntoView({ block: "center", behavior: "instant" });
      }
      control.focus({ preventScroll: true });
    });
    return () => cancelAnimationFrame(frame);
  }, [openerId, anchorId, fallbackFocusId]);

  function replaceUrl(url: string) {
    history.replaceState(history.state, "", url);
    select(url.startsWith("#") ? url : "");
  }
  function open(hash: HashFragment, control: HTMLElement) {
    const detailReturn: ReturnPoint = {
      opener: control.id,
      offset: control.getBoundingClientRect().top,
      width: innerWidth,
      height: innerHeight,
    };
    history.pushState({ detailReturn }, "", hash);
    select(hash);
  }
  function browse(hash: HashFragment) {
    replaceUrl(hash);
  }
  function dismiss() {
    if (history.state?.detailReturn) history.back();
    else replaceUrl(fallbackHash || location.pathname + location.search);
  }
  function onCancel(event: SyntheticEvent<HTMLDialogElement>) {
    event.preventDefault();
    dismiss();
  }
  return {
    dialog,
    open,
    browse,
    dismiss,
    handlers: { ref: dialog, onKeyDown: keepFocus, onCancel },
  };
}
