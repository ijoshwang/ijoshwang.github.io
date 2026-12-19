import { useEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import dynamic from "next/dynamic";
import { Menu, X } from "lucide-react";
import type { Profile } from "@/domain/profile-schema";
import { GitHubIcon } from "./brand-mark";
import { SectionLink } from "./section-navigation";
import type { NavItem, NavSectionId } from "./studio-view-model";
import styles from "./site-shell.module.css";

const ChristmasCorner = dynamic(() => import("./christmas/corner"), { ssr: false });

interface SiteHeaderProps {
  headerRef: RefObject<HTMLElement | null>;
  christmas: boolean;
  identity: Profile["identity"];
  items: readonly NavItem[];
  activeNav: NavSectionId | null;
  scrolled: boolean;
  children: ReactNode;
}

export function SiteHeader({
  headerRef,
  identity,
  items,
  activeNav,
  scrolled,
  children,
  christmas,
}: SiteHeaderProps) {
  const [open, setOpen] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);
  const nav = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!open) return undefined;
    const close = () => setOpen(false);
    function dismissOutside(event: Event) {
      if (event.target instanceof Node && !headerRef.current?.contains(event.target)) close();
    }
    function escape(event: KeyboardEvent) {
      if (event.key !== "Escape") return;
      close();
      toggle.current?.focus();
    }

    document.addEventListener("keydown", escape);
    document.addEventListener("pointerdown", dismissOutside);
    document.addEventListener("focusin", dismissOutside);
    // The menu can disappear on a text size change without a window resize.
    const observer = new ResizeObserver(([button]) => {
      if (!button?.contentRect.width) close();
    });
    if (toggle.current) observer.observe(toggle.current);
    return () => {
      document.removeEventListener("keydown", escape);
      document.removeEventListener("pointerdown", dismissOutside);
      document.removeEventListener("focusin", dismissOutside);
      observer.disconnect();
    };
  }, [open, headerRef]);

  return (
    <header
      ref={headerRef}
      className={styles.header}
      data-christmas={christmas}
      data-solid={open || scrolled}
      data-menu-open={open}
    >
      <div className={styles.row}>
        <button
          ref={toggle}
          type="button"
          aria-controls="site-nav"
          aria-expanded={open}
          aria-label={open ? "Close menu" : "Open menu"}
          className={styles.menu}
          onClick={(event) => {
            setOpen(!open);
            if (!open && event.detail === 0) {
              requestAnimationFrame(() => {
                if (document.activeElement === toggle.current)
                  nav.current?.querySelector("a")?.focus();
              });
            }
          }}
        >
          {open ? <X aria-hidden /> : <Menu aria-hidden />}
        </button>
        <SectionLink section="top" className={styles.brand} onSelect={() => setOpen(false)}>
          {identity.name}
        </SectionLink>
        <div className={styles.switcher} onClickCapture={() => setOpen(false)}>
          {children}
        </div>
        <nav ref={nav} id="site-nav" aria-label="Primary" className={styles.navigation}>
          {items.map((item) => (
            <SectionLink
              key={item.id}
              section={item.id}
              path={item.path}
              active={item.id === activeNav}
              onSelect={() => setOpen(false)}
            >
              {item.label}
            </SectionLink>
          ))}
        </nav>
        <a
          className={`icon-button ${styles.github}`}
          href={identity.contact.github}
          target="_blank"
          rel="noreferrer"
          aria-label="GitHub"
          title="GitHub"
          onClick={() => setOpen(false)}
        >
          <GitHubIcon className={styles.githubIcon} />
        </a>
      </div>
      {christmas && <ChristmasCorner suspended={open} />}
    </header>
  );
}
