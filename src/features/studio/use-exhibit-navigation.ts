import { useEffect, useLayoutEffect, useRef, useReducer, type MouseEvent } from "react";
import type { ProjectItem } from "@/domain/profile-schema";
import { findExhibit } from "./studio-view-model";

interface ReturnPoint {
  slug: string;
  top: number;
  width: number;
}

interface GalleryVisit {
  current?: ProjectItem;
  visited: ProjectItem[];
}

function visit(state: GalleryVisit, current: ProjectItem | undefined): GalleryVisit {
  if (state.current === current) return state;
  const visited =
    current && !state.visited.includes(current) ? [...state.visited, current] : state.visited;
  return { current, visited };
}

// Only entering from a card pushes an entry. Browsing projects replaces it,
// so Back and Forward always travel between the opener and the last exhibit.
export function useExhibitNavigation(projects: readonly ProjectItem[]) {
  const dialog = useRef<HTMLDialogElement>(null);
  const content = useRef<HTMLDivElement>(null);
  const [{ current, visited }, select] = useReducer(visit, { visited: [] });
  const opener = useRef<ReturnPoint | null>(null);

  useEffect(() => {
    function sync() {
      select(findExhibit(projects, window.location.hash));
    }

    sync();
    window.addEventListener("popstate", sync);
    window.addEventListener("hashchange", sync);
    return () => {
      window.removeEventListener("popstate", sync);
      window.removeEventListener("hashchange", sync);
    };
  }, [projects]);

  useLayoutEffect(() => {
    const panel = dialog.current;
    if (!panel) return undefined;
    if (current) {
      if (!panel.open) {
        opener.current = window.history.state?.galleryReturn ?? {
          slug: current.slug,
          top: 0,
          width: 0,
        };
        panel.showModal();
      }
      content.current?.scrollTo({ top: 0, behavior: "instant" });
      const oldTitle = document.title;
      document.title = `${current.name} · Selected work · ${oldTitle}`;
      return () => {
        document.title = oldTitle;
      };
    }
    if (!panel.open) return undefined;
    panel.close();
    const point = opener.current;
    if (!point) return undefined;
    // The browser can restore an anchor after popstate. Restore the exact
    // offset on the next frame, or center the card after a viewport change.
    const frame = requestAnimationFrame(() => {
      const card = document.getElementById(`card-${point.slug}`);
      if (point.width === window.innerWidth) {
        window.scrollTo({ top: point.top, behavior: "instant" });
      } else {
        card?.scrollIntoView({ block: "center", behavior: "instant" });
      }
      card?.focus({ preventScroll: true });
    });
    return () => cancelAnimationFrame(frame);
  }, [current]);

  function open(event: MouseEvent<HTMLAnchorElement>, project: ProjectItem) {
    if (event.button || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    const galleryReturn = { slug: project.slug, top: window.scrollY, width: window.innerWidth };
    window.history.pushState({ galleryReturn }, "", event.currentTarget.hash);
    select(project);
  }

  function browse(project: ProjectItem) {
    window.history.replaceState(window.history.state, "", `#${project.slug}`);
    select(project);
  }

  function dismiss() {
    if (window.history.state?.galleryReturn) {
      window.history.back();
    } else {
      window.history.replaceState(null, "", "#work");
      select(undefined);
    }
  }

  return { dialog, content, current, visited, open, browse, dismiss };
}
