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
import { exampleFiles } from "@/domain/starlab";
import type { Profile } from "@/domain/profile-schema";
import { hasOpenDialog } from "../dom";
import { plainClick } from "../use-detail-hash";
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
      if (hasOpenDialog()) return;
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
      // The browser can land on a fragment before hydration. If the reader
      // already tabbed into the section, keep their link or player focused.
      const target = document.getElementById(section);
      const alreadyReading =
        !event && target !== document.activeElement && target?.contains(document.activeElement);
      // A detail view owns Back, including restoring the exact opener and offset.
      if (returningFromDialog || alreadyReading) {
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
      if (document.fullscreenElement || landing.current === scrollTop || hasOpenDialog()) return;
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

    const initialFrame = requestAnimationFrame(() => {
      followHash();
      setScrolled(window.scrollY > 18);
    });
    window.addEventListener("hashchange", followHash);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("hashchange", followHash);
      window.removeEventListener("scroll", onScroll);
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
  pathname: string;
  search: string;
  markLanding: () => void;
}>({ navigate: null, pathname: "/", search: "", markLanding: () => {} });

interface SectionLinkProps {
  section: SectionId;
  path?: string;
  className?: string;
  active?: boolean;
  onSelect?: () => void;
  children: ReactNode;
}

export function SectionLink({
  section,
  path,
  className,
  active,
  onSelect,
  children,
}: SectionLinkProps) {
  const { navigate, pathname, search } = useContext(SectionNavigation);
  return (
    <a
      href={
        path ? buildSectionHashUrl(path, "top", search) : buildSectionHashUrl("/", section, search)
      }
      className={className}
      aria-current={active ? (path === pathname ? "page" : "location") : undefined}
      onClick={(event) => {
        if (!plainClick(event)) return;
        onSelect?.();
        if (navigate && !path) {
          event.preventDefault();
          navigate(section);
        }
      }}
    >
      {children}
    </a>
  );
}
