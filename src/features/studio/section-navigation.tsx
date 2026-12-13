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
import {
  buildSectionHashUrl,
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

export function useSectionNavigation(enabled: boolean, items: readonly NavItem[]) {
  const [active, setActive] = useState<SectionId>("top");
  const [scrolled, setScrolled] = useState(false);
  const landing = useRef<number | null>(null);

  const navigateToSection = useCallback((section: SectionId) => {
    const target = document.getElementById(section);
    if (!target) return;

    replaceSection(section);
    setActive(section);
    target.focus({ preventScroll: true });
    target.scrollIntoView({ block: "start", behavior: "instant" });
    // At the end of a tall viewport, About and contact can share one scroll position.
    landing.current = window.scrollY;
  }, []);

  useEffect(() => {
    if (!enabled) return undefined;

    function followHash(event?: HashChangeEvent) {
      const section = parseSectionHash(location.hash, items);
      if (!section || document.querySelector("dialog[open]")) return;
      // A detail view owns Back, including restoring the exact opener and offset.
      if (event && !parseSectionHash(new URL(event.oldURL).hash, items)) {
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
      if (
        landing.current === scrollTop ||
        !parseSectionHash(location.hash, items) ||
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
  }, [enabled, items, navigateToSection]);

  return { activeNav: enabled ? resolveNavForSection(active) : null, scrolled, navigateToSection };
}

export const SectionNavigation = createContext<((section: SectionId) => void) | null>(null);

interface SectionLinkProps {
  section: SectionId;
  className?: string;
  active?: boolean;
  onSelect?: () => void;
  children: ReactNode;
}

export function SectionLink({ section, className, active, onSelect, children }: SectionLinkProps) {
  const navigate = useContext(SectionNavigation);
  return (
    <a
      href={buildSectionHashUrl("/", section)}
      className={className}
      aria-current={active ? "location" : undefined}
      onClick={(event) => {
        if (event.button !== 0 || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey)
          return;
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
