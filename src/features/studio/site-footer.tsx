import { useRef } from "react";
import { Check, Copy } from "lucide-react";
import type { Profile } from "@/domain/profile-schema";
import { AgentTrio } from "../starlab/agent-trio";
import { GitHubIcon, LinkedInIcon } from "./brand-mark";
import { SectionLink } from "./section-navigation";
import { useCopyText } from "./use-copy-text";
import chapter from "./chapter.module.css";
import styles from "./site-footer.module.css";

export function SiteFooter({ identity }: { identity: Profile["identity"] }) {
  const { email, github, linkedin } = identity.contact;
  const address = useRef<HTMLAnchorElement>(null);
  const { copy, status } = useCopyText();
  const mailto = `mailto:${email}`;

  return (
    <footer id="contact" tabIndex={-1} className={styles.footer}>
      <div className={styles.wrap}>
        <div className={styles.end}>
          <div className={styles.contact}>
            <h2 className={chapter.chapter}>Get in touch</h2>
            <div className={styles.email}>
              <a ref={address} href={mailto}>
                {email}
              </a>
              <button
                type="button"
                className="icon-button"
                aria-label="Copy email address"
                onClick={() => void copy(address.current)}
              >
                {status === "copied" ? (
                  <Check aria-hidden size={21} />
                ) : (
                  <Copy aria-hidden size={21} />
                )}
              </button>
            </div>
            <div role="status" className={styles.status}>
              {status === "copied" && "Copied"}
              {status === "manual" && (
                <>
                  Copy the selected address or <a href={mailto}>open your email app</a>.
                </>
              )}
            </div>
          </div>
          <div className={styles.social}>
            <a
              href={linkedin}
              target="_blank"
              rel="noreferrer"
              className="icon-button"
              aria-label="LinkedIn"
              title="LinkedIn"
            >
              <LinkedInIcon className={styles.socialIcon} />
            </a>
            <a
              href={github}
              target="_blank"
              rel="noreferrer"
              className="icon-button"
              aria-label="GitHub"
              title="GitHub"
            >
              <GitHubIcon className={styles.socialIcon} />
            </a>
          </div>
        </div>
        <div className={styles.base}>
          <AgentTrio stop="footer" />
          <span>© 2026 {identity.name} · Crafted with AI agents.</span>
          <SectionLink section="top">
            Back to top <span aria-hidden="true">↑</span>
          </SectionLink>
        </div>
      </div>
    </footer>
  );
}
