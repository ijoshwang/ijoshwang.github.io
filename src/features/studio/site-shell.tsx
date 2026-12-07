"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, MotionConfig } from "motion/react";
import { ArrowUpRight, Check, Copy, Mail } from "lucide-react";
import type { Profile } from "@/domain/profile-schema";
import { AgentSurface } from "./agent-surface";
import { BrandMark } from "./brand-mark";
import {
  buildSectionHashUrl,
  parseInitialSurface,
  PRIMARY_NAV_ITEMS,
  resolveActiveNav,
  type NavItem,
  type NavItemId,
  type SectionId,
  type SurfaceMode,
} from "./studio-view-model";

const subscribeNoop = () => () => {};
const getClientSearch = () => window.location.search;
const getServerSearch = () => "";
const PROGRAMMATIC_SCROLL_LOCK_MS = 700;

interface SiteActionsContextValue {
  showToast: (message: string) => void;
  syncScrolledSection: (section: SectionId) => void;
  navigateToSection: (section: SectionId) => void;
  isProgrammaticScrollActive: () => boolean;
}

const SiteActionsContext = createContext<SiteActionsContextValue | null>(null);

export function useSiteActions(): SiteActionsContextValue {
  const ctx = useContext(SiteActionsContext);
  if (!ctx) {
    throw new Error("useSiteActions must be used inside SiteShell.");
  }
  return ctx;
}

interface SiteShellProps {
  profile: Profile;
  llmsTxt: string;
  profileJson: string;
  children: React.ReactNode;
}

function replaceSectionUrl(section: SectionId): void {
  const nextUrl = buildSectionHashUrl(window.location.pathname, section, window.location.search);
  const currentUrl = `${window.location.pathname}${window.location.search}${window.location.hash}`;
  if (currentUrl !== nextUrl) {
    window.history.replaceState(null, "", nextUrl);
  }
}

export function SiteShell({ profile, llmsTxt, profileJson, children }: SiteShellProps) {
  const pathname = usePathname();
  const isHomeRoute = pathname === "/" || pathname === "";

  const urlSearch = useSyncExternalStore(subscribeNoop, getClientSearch, getServerSearch);
  const urlDefaultSurface = useMemo(() => {
    const params = new URLSearchParams(urlSearch);
    return parseInitialSurface(params.get("surface"));
  }, [urlSearch]);

  const [surfaceOverride, setSurfaceOverride] = useState<SurfaceMode | null>(null);
  const [agentFormat, setAgentFormat] = useState<"llms" | "json">("llms");
  const [activeSection, setActiveSection] = useState<SectionId>("top");
  const [pendingScrollSection, setPendingScrollSection] = useState<SectionId | null>(null);
  const [scrolled, setScrolled] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const programmaticScrollUntilRef = useRef(0);

  const surface = surfaceOverride ?? urlDefaultSurface;
  const activeNav: NavItemId | null =
    surface === "human" ? resolveActiveNav(pathname, activeSection) : null;

  const setSurface = useCallback(
    (updater: SurfaceMode | ((prev: SurfaceMode) => SurfaceMode)) =>
      setSurfaceOverride((prev) => {
        const current = prev ?? urlDefaultSurface;
        return typeof updater === "function" ? updater(current) : updater;
      }),
    [urlDefaultSurface],
  );

  const showToast = useCallback((message: string) => {
    setToast(message);
    window.setTimeout(() => {
      setToast((current) => (current === message ? null : current));
    }, 2000);
  }, []);

  const copyText = useCallback(
    (text: string, label: string) => {
      void navigator.clipboard.writeText(text).then(() => {
        showToast(label);
      });
    },
    [showToast],
  );

  const isProgrammaticScrollActive = useCallback(
    () => performance.now() < programmaticScrollUntilRef.current,
    [],
  );

  const syncScrolledSection = useCallback((section: SectionId) => {
    setActiveSection(section);
    replaceSectionUrl(section);
  }, []);

  const scrollToHomeSection = useCallback((section: SectionId) => {
    programmaticScrollUntilRef.current = performance.now() + PROGRAMMATIC_SCROLL_LOCK_MS;
    setActiveSection(section);
    replaceSectionUrl(section);

    if (section === "top") {
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }

    const element = document.getElementById(section);
    element?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, []);

  const navigateToSection = useCallback(
    (section: SectionId) => {
      if (surface === "agent") {
        setSurface("human");
        setPendingScrollSection(section);
        setActiveSection(section);
        replaceSectionUrl(section);
        return;
      }
      scrollToHomeSection(section);
    },
    [scrollToHomeSection, setSurface, surface],
  );

  useEffect(() => {
    if (surface !== "human" || !pendingScrollSection) return undefined;
    const target = pendingScrollSection;
    const frameId = window.requestAnimationFrame(() => {
      setPendingScrollSection(null);
      scrollToHomeSection(target);
    });
    return () => window.cancelAnimationFrame(frameId);
  }, [pendingScrollSection, scrollToHomeSection, surface]);

  const actionsValue = useMemo<SiteActionsContextValue>(
    () => ({
      showToast,
      syncScrolledSection,
      navigateToSection,
      isProgrammaticScrollActive,
    }),
    [isProgrammaticScrollActive, navigateToSection, showToast, syncScrolledSection],
  );

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const handleNavClick = useCallback(
    (event: React.MouseEvent<HTMLAnchorElement>, item: NavItem) => {
      if (item.kind === "route") {
        setSurface("human");
        return;
      }
      if (item.id === "contact") {
        const contactEl = document.getElementById("contact");
        if (contactEl && surface === "human") {
          event.preventDefault();
          contactEl.scrollIntoView({ behavior: "smooth", block: "start" });
          return;
        }
      }
      if (!isHomeRoute) {
        setSurface("human");
        return;
      }
      event.preventDefault();
      navigateToSection(item.id);
    },
    [isHomeRoute, navigateToSection, setSurface, surface],
  );

  const handleBrandClick = useCallback(
    (event: React.MouseEvent<HTMLAnchorElement>) => {
      if (!isHomeRoute) {
        setSurface("human");
        return;
      }
      event.preventDefault();
      navigateToSection("top");
    },
    [isHomeRoute, navigateToSection, setSurface],
  );

  return (
    <MotionConfig reducedMotion="user">
      <SiteActionsContext.Provider value={actionsValue}>
        <div
          data-theme="light"
          className="craft-color relative min-h-screen overflow-x-clip bg-[var(--bg-canvas)] text-[var(--ink-primary)]"
        >
          {surface === "human" && isHomeRoute && (
            <div
              aria-hidden="true"
              className="editorial-top-bleed pointer-events-none absolute inset-x-0 top-0 h-[420px]"
            />
          )}

          {/* Refined Single-Line Navigation: Brand + Precision Pill Nav */}
          <header
            className={`craft-color sticky top-0 z-30 ${
              scrolled
                ? "border-b border-[var(--border-subtle)] bg-[var(--surface-header)] backdrop-blur-md"
                : "border-b border-transparent bg-transparent"
            }`}
          >
            <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:px-8">
              <Link
                href="/"
                onClick={handleBrandClick}
                className="craft-color flex shrink-0 cursor-pointer items-center gap-2.5 text-left hover:opacity-80"
              >
                <BrandMark className="h-6 w-6 shrink-0 sm:h-7 sm:w-7" />
                <span className="font-display text-base font-semibold tracking-[-0.025em] text-[var(--ink-primary)] sm:text-[1.0625rem]">
                  {profile.identity.name}
                </span>
              </Link>

              <nav
                aria-label="Primary"
                className="flex items-center gap-0.5 rounded-full border border-[var(--border-subtle)]/90 bg-[var(--surface-elevated)]/85 p-1 shadow-[var(--shadow-mini)] backdrop-blur-sm sm:gap-1"
              >
                {PRIMARY_NAV_ITEMS.map((item) => {
                  const active = activeNav === item.id;
                  return (
                    <Link
                      key={item.id}
                      href={item.href}
                      onClick={(event) => handleNavClick(event, item)}
                      aria-current={
                        active ? (item.kind === "route" ? "page" : "location") : undefined
                      }
                      className={`craft-color relative cursor-pointer rounded-full px-3 py-1.5 text-sm font-medium sm:px-4 ${
                        active
                          ? "text-[var(--ink-primary)]"
                          : "text-[var(--ink-muted)] hover:text-[var(--ink-primary)]"
                      }`}
                    >
                      {active && (
                        <motion.span
                          layoutId="primary-nav-pill"
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-0 rounded-full bg-[var(--surface-subtle)]"
                          transition={{ type: "spring", stiffness: 360, damping: 32 }}
                        />
                      )}
                      <span className="relative z-10">{item.label}</span>
                    </Link>
                  );
                })}
              </nav>
            </div>
          </header>

          {surface === "agent" ? (
            <AgentSurface
              key={agentFormat}
              llmsTxt={llmsTxt}
              profileJson={profileJson}
              initialFormat={agentFormat}
              onReturnToHuman={() => setSurface("human")}
            />
          ) : (
            <main className="relative z-10 mx-auto max-w-6xl px-4 pt-2 pb-16 sm:px-8 sm:pt-4">
              {children}

              {/* Quiet Contact & Agent Surface Footer */}
              <footer
                id="contact"
                className="mt-20 scroll-mt-24 border-t border-[var(--border-subtle)] pt-12 sm:mt-24 sm:pt-14"
              >
                <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
                  <div className="max-w-[52ch] select-text">
                    <h2 className="font-display text-heading font-semibold tracking-[-0.03em] text-[var(--ink-primary)]">
                      Get in touch
                    </h2>
                    <p className="mt-2 text-body text-[var(--ink-secondary)]">
                      {profile.identity.location}. {profile.identity.availability}.
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-4">
                    <button
                      type="button"
                      onClick={() =>
                        copyText(
                          profile.identity.contact.email,
                          `Copied ${profile.identity.contact.email}`,
                        )
                      }
                      className="craft-interactive inline-flex cursor-pointer items-center gap-2 rounded-full bg-[var(--ink-primary)] px-5 py-2.5 text-sm font-medium text-[var(--bg-canvas)] hover:-translate-y-0.5 hover:opacity-90 active:translate-y-0"
                    >
                      <Mail className="h-4 w-4" />
                      <span>{profile.identity.contact.email}</span>
                      <Copy className="h-3.5 w-3.5 opacity-75" />
                    </button>

                    <a
                      href={profile.identity.contact.github}
                      target="_blank"
                      rel="noreferrer"
                      className="craft-color inline-flex cursor-pointer items-center gap-1 text-sm font-medium text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] hover:underline hover:underline-offset-4"
                    >
                      <span>GitHub</span>
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </a>

                    <a
                      href={profile.identity.contact.linkedin}
                      target="_blank"
                      rel="noreferrer"
                      className="craft-color inline-flex cursor-pointer items-center gap-1 text-sm font-medium text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] hover:underline hover:underline-offset-4"
                    >
                      <span>LinkedIn</span>
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </a>
                  </div>
                </div>

                {/* Colophon & Agent Protocol */}
                <div className="mt-10 flex flex-col justify-between gap-3 border-t border-[var(--border-subtle)] pt-6 text-sm text-[var(--ink-muted)] lg:flex-row lg:items-center">
                  <p className="select-text">
                    {profile.colophon.summary} {profile.colophon.workHistoryNote}
                  </p>

                  <div className="flex shrink-0 flex-wrap items-center gap-x-5 gap-y-2">
                    <button
                      type="button"
                      onClick={() => {
                        setAgentFormat("llms");
                        setSurface("agent");
                      }}
                      className="craft-color cursor-pointer font-mono text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] hover:underline hover:underline-offset-4"
                    >
                      Agent view (/llms.txt)
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setAgentFormat("json");
                        setSurface("agent");
                      }}
                      className="craft-color cursor-pointer font-mono text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] hover:underline hover:underline-offset-4"
                    >
                      /profile.json
                    </button>
                  </div>
                </div>
              </footer>
            </main>
          )}

          {toast && (
            <div
              role="status"
              className="fixed top-20 right-5 z-50 inline-flex items-center gap-2 rounded-full border border-[var(--accent-shared-border)] bg-[var(--surface-elevated)] px-4 py-2 text-sm font-medium text-[var(--ink-primary)] shadow-lg"
            >
              <Check className="h-4 w-4 text-[var(--accent-shared)]" />
              {toast}
            </div>
          )}
        </div>
      </SiteActionsContext.Provider>
    </MotionConfig>
  );
}
