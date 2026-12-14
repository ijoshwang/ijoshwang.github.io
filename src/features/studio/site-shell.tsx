"use client";

import { useMemo, useRef, useSyncExternalStore } from "react";
import { usePathname } from "next/navigation";

import type { Profile } from "@/domain/profile-schema";
import { AgentSurface } from "./agent-surface";
import { SiteHeader } from "./site-header";
import { SiteFooter } from "./site-footer";
import { SectionLink, SectionNavigation, useSectionNavigation } from "./section-navigation";
import { isChristmasVisit, primaryNavItems, resolveSurfaceSearch } from "./studio-view-model";
import { Viewpoint, useViewpoint } from "./use-viewpoint";
import { ViewpointSwitch } from "./viewpoint";
import styles from "./site-shell.module.css";

const subscribeNoop = () => () => {};
const getClientSearch = () => window.location.search;
const getServerSearch = () => "";
// A static page may be served long after export. Take one reading per document.
const christmas = typeof window !== "undefined" && isChristmasVisit(new Date());

interface SiteShellProps {
  profile: Profile;
  llmsTxt: string;
  profileJson: string;
  children: React.ReactNode;
}

export function SiteShell({ profile, llmsTxt, profileJson, children }: SiteShellProps) {
  const pathname = usePathname();
  const headerRef = useRef<HTMLElement>(null);
  const urlSearch = useSyncExternalStore(subscribeNoop, getClientSearch, getServerSearch);
  // Read the query once in the hydrated shell, including on secondary pages.
  const { agent, search } = resolveSurfaceSearch(urlSearch);
  const home = !agent && (pathname === "/" || pathname === "");
  const items = primaryNavItems(profile.notes.length);
  const { activeNav, scrolled, navigateToSection, markLanding } = useSectionNavigation(
    home,
    items,
    profile,
  );
  const navigation = useMemo(
    () => ({ navigate: home ? navigateToSection : null, search, markLanding }),
    [home, navigateToSection, search, markLanding],
  );
  const view = useViewpoint(markLanding, headerRef);
  const seasonal = useSyncExternalStore(
    subscribeNoop,
    () => christmas,
    () => false,
  );

  return (
    <SectionNavigation.Provider value={navigation}>
      <Viewpoint.Provider value={view}>
        <div data-viewpoint={view.side} className={styles.site}>
          {home && (
            <SectionLink section="starlab" className={styles.skip}>
              Skip to StarLab
            </SectionLink>
          )}
          <SiteHeader
            headerRef={headerRef}
            identity={profile.identity}
            items={items}
            activeNav={!agent && pathname.startsWith("/notes/") ? "notes" : activeNav}
            christmas={home && seasonal}
            scrolled={!home || scrolled}
          >
            {home && <ViewpointSwitch />}
          </SiteHeader>
          <main id="top" tabIndex={-1} className={home ? undefined : styles.secondary}>
            {agent ? (
              <AgentSurface
                llmsTxt={llmsTxt}
                profileJson={profileJson}
                onReturnToHuman={() => {
                  const url = new URL(location.href);
                  url.search = search;
                  location.assign(url);
                }}
              />
            ) : (
              children
            )}
          </main>
          {home && <SiteFooter identity={profile.identity} />}
        </div>
      </Viewpoint.Provider>
    </SectionNavigation.Provider>
  );
}
