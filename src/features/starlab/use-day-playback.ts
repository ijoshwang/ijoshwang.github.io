import { motionPreference } from "../motion";
import { useEffect, useRef, type Dispatch, type RefObject } from "react";
import type { MomentId } from "@/domain/profile-schema";
import type { DayAction, DayState } from "./starlab-view-model";

const durations: Record<MomentId, number> = {
  brief: 6100,
  console: 6300,
  coding: 6800,
  cart: 6100,
  journal: 6700,
};

function inView(stage: HTMLElement, starting: boolean) {
  const rect = stage.getBoundingClientRect();
  const header = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
  const visible = Math.min(innerHeight, rect.bottom) - Math.max(header, rect.top);
  return (
    !document.hidden &&
    rect.height > 0 &&
    (!starting || rect.top >= header - 8) &&
    visible >= 0.78 * Math.min(rect.height, innerHeight - header)
  );
}

// Scroll only determines visibility. Advancing the day never controls the page.
export function useDayPlayback(
  stage: RefObject<HTMLElement | null>,
  id: MomentId,
  status: DayState["status"],
  dispatch: Dispatch<DayAction>,
) {
  const remaining = useRef<number | null>(null);
  useEffect(() => {
    const node = stage.current;
    if (!node || status === "still") return undefined;
    const reduced = motionPreference();
    let frame = 0;
    let timer = 0;
    const stop = () => {
      clearTimeout(timer);
      dispatch({ type: "stop" });
    };
    const check = () => {
      frame = 0;
      clearTimeout(timer);
      if (!inView(node, status === "idle")) {
        if (status !== "idle") stop();
        return;
      }
      if (status !== "idle" || reduced.matches) return;
      timer = window.setTimeout(() => {
        if (
          inView(node, true) &&
          !reduced.matches &&
          !node.contains(document.activeElement) &&
          !document.querySelector('dialog[open],header button[aria-expanded="true"]')
        ) {
          dispatch({ type: "settled" });
        }
      }, 480);
    };
    const queue = () => {
      if (!frame) frame = requestAnimationFrame(check);
    };
    const visibility = () => (document.hidden ? stop() : queue());
    if (status === "idle") queue();
    window.addEventListener("scroll", queue, { passive: true });
    window.addEventListener("resize", queue);
    reduced.addEventListener("change", stop);
    document.addEventListener("visibilitychange", visibility);
    return () => {
      cancelAnimationFrame(frame);
      clearTimeout(timer);
      window.removeEventListener("scroll", queue);
      window.removeEventListener("resize", queue);
      reduced.removeEventListener("change", stop);
      document.removeEventListener("visibilitychange", visibility);
    };
  }, [stage, status, dispatch]);

  useEffect(() => {
    if (status === "paused") return undefined;
    if (status !== "playing") {
      remaining.current = null;
      return undefined;
    }
    const duration = remaining.current ?? durations[id];
    const deadline = performance.now() + duration;
    let finished = false;
    const timer = window.setTimeout(() => {
      finished = true;
      dispatch({ type: document.hidden ? "stop" : "advance" });
    }, duration);
    return () => {
      clearTimeout(timer);
      remaining.current = finished ? null : Math.max(1, deadline - performance.now());
    };
  }, [id, status, dispatch]);
}
