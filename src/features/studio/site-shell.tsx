"use client";

import { useSyncExternalStore } from "react";
import { usePathname } from "next/navigation";

import type { Profile } from "@/domain/profile-schema";
import { AgentSurface } from "./agent-surface";
import { SiteHeader } from "./site-header";
import { SiteFooter } from "./site-footer";
import { SectionLink, SectionNavigation, useSectionNavigation } from "./section-navigation";
import { parseInitialSurface } from "./studio-view-model";
import { Viewpoint, ViewpointSwitch, useViewpoint } from "./viewpoint";
import styles from "./site-shell.module.css";

const subscribeNoop = () => () => {};
const getClientSearch = () => window.location.search;
const getServerSearch = () => "";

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
  const view = useViewpoint();

  return (
    <SectionNavigation.Provider value={home ? navigateToSection : null}>
      <Viewpoint.Provider value={view}>
        <div data-viewpoint={view.side} className={styles.site}>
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
            {home && <ViewpointSwitch />}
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
        </div>
      </Viewpoint.Provider>
    </SectionNavigation.Provider>
  );
}
