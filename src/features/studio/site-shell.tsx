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
import { MotionConfig } from "motion/react";
import { ArrowUpRight, Check, Copy, Mail, Moon, Sun } from "lucide-react";
import type { Profile } from "@/domain/profile-schema";
import { AgentSurface } from "./agent-surface";
import { BrandMark } from "./brand-mark";
import {
  buildSectionHashUrl,
  parseInitialSurface,
  parseInitialTheme,
  PRIMARY_NAV_ITEMS,
  resolveNavForSection,
  type NavSectionId,
  type SectionId,
  type SurfaceMode,
  type ThemeMode,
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
  const urlDefaults = useMemo(() => {
    const params = new URLSearchParams(urlSearch);
    return {
      theme: parseInitialTheme(params.get("theme")),
      surface: parseInitialSurface(params.get("surface")),
    };
  }, [urlSearch]);

  const [themeOverride, setThemeOverride] = useState<ThemeMode | null>(null);
  const [surfaceOverride, setSurfaceOverride] = useState<SurfaceMode | null>(null);
  const [agentFormat, setAgentFormat] = useState<"llms" | "json">("llms");
  const [activeSection, setActiveSection] = useState<SectionId>("top");
  const [pendingScrollSection, setPendingScrollSection] = useState<SectionId | null>(null);
  const [scrolled, setScrolled] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const programmaticScrollUntilRef = useRef(0);

  const theme = themeOverride ?? urlDefaults.theme;
  const surface = surfaceOverride ?? urlDefaults.surface;
  const activeNav: NavSectionId | null =
    surface === "human" && isHomeRoute ? resolveNavForSection(activeSection) : null;

  const setTheme = useCallback(
    (updater: ThemeMode | ((prev: ThemeMode) => ThemeMode)) =>
      setThemeOverride((prev) => {
        const current = prev ?? urlDefaults.theme;
        return typeof updater === "function" ? updater(current) : updater;
      }),
    [urlDefaults.theme],
  );

  const setSurface = useCallback(
    (updater: SurfaceMode | ((prev: SurfaceMode) => SurfaceMode)) =>
      setSurfaceOverride((prev) => {
        const current = prev ?? urlDefaults.surface;
        return typeof updater === "function" ? updater(current) : updater;
      }),
    [urlDefaults.surface],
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
    (event: React.MouseEvent<HTMLAnchorElement>, sectionId: NavSectionId) => {
      if (!isHomeRoute) {
        setSurface("human");
        return;
      }
      event.preventDefault();
      navigateToSection(sectionId);
    },
    [isHomeRoute, navigateToSection, setSurface],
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
          data-theme={theme}
          className="craft-color relative min-h-screen overflow-x-clip bg-[var(--bg-canvas)] text-[var(--ink-primary)]"
        >
          {surface === "human" && isHomeRoute && (
            <div
              aria-hidden="true"
              className="editorial-top-bleed pointer-events-none absolute inset-x-0 top-0 h-[520px]"
            />
          )}

          {/* Minimal Single-Line Header: Brand + Core Section Nav + Theme Toggle */}
          <header
            className={`craft-color sticky top-0 z-30 ${
              scrolled
                ? "border-b border-[var(--border-subtle)] bg-[var(--surface-header)] backdrop-blur-md"
                : "border-b border-transparent bg-transparent"
            }`}
          >
            <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-8">
              <Link
                href="/"
                onClick={handleBrandClick}
                className="craft-color flex shrink-0 cursor-pointer items-center gap-2.5 text-left hover:opacity-80"
              >
                <BrandMark className="h-6 w-6 shrink-0 sm:h-7 sm:w-7" />
                <span className="font-display text-base font-semibold tracking-[-0.025em] text-[var(--ink-primary)] sm:text-lg">
                  {profile.identity.name}
                </span>
              </Link>

              <nav aria-label="Primary" className="flex items-center gap-5 sm:gap-8">
                {PRIMARY_NAV_ITEMS.map((item) => {
                  const active = activeNav === item.id;
                  return (
                    <Link
                      key={item.id}
                      href={item.href}
                      onClick={(event) => handleNavClick(event, item.id)}
                      aria-current={active ? "location" : undefined}
                      className={`craft-color relative cursor-pointer py-1 text-sm font-medium ${
                        active
                          ? "text-[var(--ink-primary)]"
                          : "text-[var(--ink-muted)] hover:text-[var(--ink-primary)]"
                      }`}
                    >
                      {item.label}
                      {active && (
                        <span
                          aria-hidden="true"
                          className="absolute inset-x-0 -bottom-0.5 h-[2px] bg-[var(--accent-coding)]"
                        />
                      )}
                    </Link>
                  );
                })}
              </nav>

              <button
                type="button"
                onClick={() => setTheme((prev) => (prev === "light" ? "dark" : "light"))}
                aria-label={`Switch to ${theme === "light" ? "dark" : "light"} mode`}
                className="craft-interactive inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full border border-[var(--border-subtle)] bg-[var(--surface-elevated)]/85 text-[var(--ink-secondary)] hover:border-[var(--border-strong)] hover:bg-[var(--surface-hover)] hover:text-[var(--ink-primary)]"
              >
                {theme === "light" ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
              </button>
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
            <main className="relative z-10 mx-auto max-w-6xl px-4 pt-4 pb-20 sm:px-8 sm:pt-6">
              {children}

              {/* Quiet Contact, Colophon & Footer-Anchored Agent Surface */}
              <footer
                id="contact"
                className="mt-24 scroll-mt-24 border-t border-[var(--border-subtle)] pt-12 sm:mt-28 sm:pt-14"
              >
                <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
                  <div className="max-w-[54ch] select-text">
                    <h2 className="font-display text-heading font-semibold tracking-[-0.03em] text-[var(--ink-primary)]">
                      Get in touch
                    </h2>
                    <p className="mt-2.5 text-body text-[var(--ink-secondary)]">
                      {profile.identity.location}. {profile.identity.availability}.{" "}
                      {profile.colophon.workHistoryNote}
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

                {/* Colophon & Agent Surface */}
                <div className="mt-12 flex flex-col justify-between gap-3 border-t border-[var(--border-subtle)] pt-6 text-sm text-[var(--ink-muted)] lg:flex-row lg:items-center">
                  <p className="select-text">{profile.colophon.summary}</p>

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
