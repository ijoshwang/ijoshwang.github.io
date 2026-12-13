"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  useSyncExternalStore,
} from "react";
import { usePathname } from "next/navigation";
import { MotionConfig } from "motion/react";
import { Moon, Sun } from "lucide-react";
import type { Profile } from "@/domain/profile-schema";
import { AgentSurface } from "./agent-surface";
import { SiteHeader } from "./site-header";
import { SiteFooter } from "./site-footer";
import { SectionLink, SectionNavigation, useSectionNavigation } from "./section-navigation";
import {
  parseInitialSurface,
  parseInitialTheme,
  type ThemeMode,
  type SectionId,
} from "./studio-view-model";
import styles from "./site-shell.module.css";

const subscribeNoop = () => () => {};
const getClientSearch = () => window.location.search;
const getServerSearch = () => "";

interface SiteActionsContextValue {
  showToast: (message: string) => void;
  navigateToSection: (section: SectionId) => void;
}

const SiteActionsContext = createContext<SiteActionsContextValue | null>(null);

export function useSiteActions(): SiteActionsContextValue {
  const ctx = useContext(SiteActionsContext);
  if (!ctx) throw new Error("useSiteActions must be used inside SiteShell.");
  return ctx;
}

interface SiteShellProps {
  profile: Profile;
  llmsTxt: string;
  profileJson: string;
  children: React.ReactNode;
}

export function SiteShell({ profile, llmsTxt, profileJson, children }: SiteShellProps) {
  const pathname = usePathname();
  const urlSearch = useSyncExternalStore(subscribeNoop, getClientSearch, getServerSearch);
  const params = new URLSearchParams(urlSearch);
  const agent = parseInitialSurface(params.get("surface")) === "agent";
  const home = !agent && (pathname === "/" || pathname === "");
  const { activeNav, scrolled, navigateToSection } = useSectionNavigation(home);
  const [themeOverride, setThemeOverride] = useState<ThemeMode | null>(null);
  const theme = themeOverride ?? parseInitialTheme(params.get("theme"));
  const [toast, setToast] = useState<string | null>(null);
  const showToast = useCallback((message: string) => {
    setToast(message);
    window.setTimeout(() => setToast((current) => (current === message ? null : current)), 2000);
  }, []);
  const actions = useMemo(() => ({ showToast, navigateToSection }), [showToast, navigateToSection]);

  return (
    <MotionConfig reducedMotion="user">
      <SectionNavigation.Provider value={home ? navigateToSection : null}>
        <SiteActionsContext.Provider value={actions}>
          <div data-theme={theme} className={styles.site}>
            {home && (
              <SectionLink section="starlab" className={styles.skip}>
                Skip to StarLab
              </SectionLink>
            )}
            <SiteHeader
              identity={profile.identity}
              activeNav={activeNav}
              scrolled={!home || scrolled}
            >
              <button
                type="button"
                onClick={() => setThemeOverride(theme === "light" ? "dark" : "light")}
                aria-label={`Switch to ${theme === "light" ? "dark" : "light"} mode`}
                className={styles.theme}
              >
                {theme === "light" ? <Moon aria-hidden /> : <Sun aria-hidden />}
              </button>
            </SiteHeader>
            <main id="top" tabIndex={-1} className={home ? undefined : styles.secondary}>
              {agent ? (
                <AgentSurface
                  llmsTxt={llmsTxt}
                  profileJson={profileJson}
                  onReturnToHuman={() => {
                    const url = new URL(location.href);
                    url.searchParams.delete("surface");
                    location.assign(url);
                  }}
                />
              ) : (
                children
              )}
            </main>
            {home && <SiteFooter identity={profile.identity} />}
            {toast && (
              <div role="status" className={styles.toast}>
                {toast}
              </div>
            )}
          </div>
        </SiteActionsContext.Provider>
      </SectionNavigation.Provider>
    </MotionConfig>
  );
}
