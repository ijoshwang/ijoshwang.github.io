"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { plainClick } from "../use-detail-hash";
import { exampleFiles } from "../starlab/starlab-view-model";
import type { Profile } from "@/domain/profile-schema";
import {
  buildSectionHashUrl,
  findPortrait,
  parseSectionHash,
  type NavItem,
  resolveNavForSection,
  resolveScrolledSection,
  type SectionId,
} from "./studio-view-model";

function replaceSection(section: SectionId) {
  const url = buildSectionHashUrl(location.pathname, section, location.search);
  if (url !== location.pathname + location.search + location.hash) {
    history.replaceState(history.state, "", url);
  }
}

// Rotation can clamp the old scroll position to the footer before scroll tracking
// runs. Only follow the player if the viewer was still looking at it.
function keepFilmInView(markLanding: () => void) {
  const film = document.querySelector("#about iframe");
  if (!film) return undefined;
  const orientation = window.matchMedia("(orientation: landscape)");
  let visible = false;
  const observer = new IntersectionObserver(
    ([entry]) => {
      visible = (entry?.intersectionRatio ?? 0) >= 0.5;
    },
    { threshold: 0.5 },
  );
  observer.observe(film);
  let beforeFullScreen: { landscape: boolean; top: number } | undefined;
  let restoreFrame = 0;
  const align = () => {
    if (beforeFullScreen) return;
    if (visible && document.activeElement === film && location.hash === "#about") {
      film.scrollIntoView({ block: "center", behavior: "instant" });
      markLanding();
    }
  };
  function fullScreenChanged() {
    if (document.fullscreenElement === film && location.hash === "#about") {
      beforeFullScreen = { landscape: orientation.matches, top: window.scrollY };
    } else if (beforeFullScreen) {
      const previous = beforeFullScreen;
      // Safari can adjust the document scroll again as it restores the window.
      const restore = () => {
        if (previous.landscape === orientation.matches) {
          window.scrollTo({ top: previous.top, behavior: "instant" });
        } else {
          film?.scrollIntoView({ block: "center", behavior: "instant" });
        }
        markLanding();
      };
      restore();
      restoreFrame = requestAnimationFrame(() => {
        restore();
        beforeFullScreen = undefined;
      });
    }
  }
  document.addEventListener("fullscreenchange", fullScreenChanged);
  orientation.addEventListener("change", align);
  return () => {
    observer.disconnect();
    cancelAnimationFrame(restoreFrame);
    document.removeEventListener("fullscreenchange", fullScreenChanged);
    orientation.removeEventListener("change", align);
  };
}

export function useSectionNavigation(
  enabled: boolean,
  items: readonly NavItem[],
  profile: Profile,
) {
  const [active, setActive] = useState<SectionId>("top");
  const [scrolled, setScrolled] = useState(false);
  const landing = useRef<number | null>(null);

  // A jump or a correction for a new crop leaves the same section selected
  // until the reader moves away from the resulting scroll position.
  const markLanding = useCallback(() => {
    landing.current = window.scrollY;
  }, []);

  const navigateToSection = useCallback(
    (section: SectionId) => {
      const target = document.getElementById(section);
      if (!target) return;

      replaceSection(section);
      setActive(section);
      target.focus({ preventScroll: true });
      target.scrollIntoView({ block: "start", behavior: "instant" });
      // At the end of a tall viewport, About and contact can share one scroll position.
      markLanding();
    },
    [markLanding],
  );

  useEffect(() => {
    // Dialogs already restore the opener on Back. Until load, Chrome can repeat
    // that scroll after the visitor has continued to another section.
    if (!enabled || document.readyState === "complete" || history.scrollRestoration !== "auto")
      return undefined;
    history.scrollRestoration = "manual";
    // Restoration is per history entry. Load can finish with a dialog open,
    // leaving the return entry in manual mode until the next traversal.
    function resume() {
      if (document.readyState === "complete") history.scrollRestoration = "auto";
    }
    window.addEventListener("load", resume, { once: true });
    window.addEventListener("popstate", resume);
    return () => {
      window.removeEventListener("load", resume);
      window.removeEventListener("popstate", resume);
      history.scrollRestoration = "auto";
    };
  }, [enabled]);

  useEffect(() => {
    if (!enabled) return undefined;

    const detailHashes = new Set([
      ...profile.gallery.map((slug) => "#" + slug),
      ...exampleFiles(profile.starlab).map(({ hash }) => hash),
    ]);

    function followHash(event?: HashChangeEvent) {
      if (document.querySelector("dialog[open]")) return;
      const previous = event && new URL(event.oldURL).hash;
      const returningFromDialog =
        previous && (findPortrait(previous) || detailHashes.has(previous));
      // The diagram anchor moves during layout. Land on its final position and
      // keep the specific link until the reader scrolls on.
      if (location.hash === "#day" || location.hash === "#architecture") {
        setActive("starlab");
        if (!returningFromDialog) {
          document.getElementById(location.hash.slice(1))?.scrollIntoView({ behavior: "instant" });
          markLanding();
        }
        return;
      }
      const section = parseSectionHash(location.hash, items);
      if (!section) {
        // A broken fragment can leave the viewport unchanged and fire no scroll.
        // Give a detail dialog the frame to open before updating the location.
        if (event) {
          landing.current = null;
          onScroll();
        }
        return;
      }
      // A detail view owns Back, including restoring the exact opener and offset.
      if (returningFromDialog) {
        setActive(section);
      } else if (event || location.hash) {
        navigateToSection(section);
      }
    }

    let frame = 0;
    function syncScroll() {
      frame = 0;
      const scrollTop = window.scrollY;
      setScrolled(scrollTop > 18);
      // Ignore scroll changes while a dialog or the full-screen player owns the viewport.
      if (
        document.fullscreenElement ||
        landing.current === scrollTop ||
        document.querySelector("dialog[open]")
      )
        return;
      landing.current = null;

      const sectionPositions = items.flatMap(({ id }) => {
        const node = document.getElementById(id);
        return node ? [{ id, top: node.getBoundingClientRect().top + scrollTop }] : [];
      });
      const section = resolveScrolledSection({
        scrollTop,
        viewportHeight: window.innerHeight,
        docHeight: document.documentElement.scrollHeight,
        sectionPositions,
      });
      setActive(section);
      replaceSection(section);
    }

    function onScroll() {
      if (!frame) frame = requestAnimationFrame(syncScroll);
    }

    const stopFollowingFilm = keepFilmInView(markLanding);
    const initialFrame = requestAnimationFrame(() => {
      followHash();
      setScrolled(window.scrollY > 18);
    });
    window.addEventListener("hashchange", followHash);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("hashchange", followHash);
      window.removeEventListener("scroll", onScroll);
      stopFollowingFilm?.();
      cancelAnimationFrame(initialFrame);
      cancelAnimationFrame(frame);
    };
  }, [enabled, items, profile, navigateToSection, markLanding]);

  return {
    activeNav: enabled ? resolveNavForSection(active) : null,
    scrolled,
    navigateToSection,
    markLanding,
  };
}

export const SectionNavigation = createContext<{
  navigate: ((section: SectionId) => void) | null;
  search: string;
}>({ navigate: null, search: "" });

interface SectionLinkProps {
  section: SectionId;
  className?: string;
  active?: boolean;
  onSelect?: () => void;
  children: ReactNode;
}

export function SectionLink({ section, className, active, onSelect, children }: SectionLinkProps) {
  const { navigate, search } = useContext(SectionNavigation);
  return (
    <a
      href={buildSectionHashUrl("/", section, search)}
      className={className}
      aria-current={active ? "location" : undefined}
      onClick={(event) => {
        if (!plainClick(event)) return;
        onSelect?.();
        if (navigate) {
          event.preventDefault();
          navigate(section);
        }
      }}
    >
      {children}
    </a>
  );
}
