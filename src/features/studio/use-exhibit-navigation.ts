import { useLayoutEffect, useRef, useReducer, type MouseEvent } from "react";
import { plainClick, useDetailHash } from "../use-detail-hash";
import type { Exhibit } from "@/domain/profile-schema";
import { findExhibit } from "./studio-view-model";

interface GalleryVisit {
  current?: Exhibit;
  visited: Exhibit[];
}

function visit(state: GalleryVisit, current: Exhibit | undefined): GalleryVisit {
  if (state.current === current) return state;
  const visited =
    current && !state.visited.includes(current) ? [...state.visited, current] : state.visited;
  return { current, visited };
}

export function useExhibitNavigation(projects: readonly Exhibit[]) {
  const content = useRef<HTMLDivElement>(null);
  const [{ current, visited }, select] = useReducer(visit, { visited: [] });
  const detail = useDetailHash({
    select: (hash) => select(findExhibit(projects, hash)),
    opener: current && "card-" + current.slug,
    fallback: "#work",
  });

  useLayoutEffect(() => {
    if (!current) return undefined;
    content.current?.scrollTo({ top: 0, behavior: "instant" });
    const oldTitle = document.title;
    document.title = `${current.name} · Selected work · ${oldTitle}`;
    return () => {
      document.title = oldTitle;
    };
  }, [current]);

  function open(event: MouseEvent<HTMLAnchorElement>) {
    if (!plainClick(event)) return;
    event.preventDefault();
    detail.open(event.currentTarget.hash, event.currentTarget);
  }
  function browse(project: Exhibit) {
    detail.browse("#" + project.slug);
  }
  return {
    handlers: detail.handlers,
    content,
    current,
    visited,
    open,
    browse,
    dismiss: detail.dismiss,
  };
}
