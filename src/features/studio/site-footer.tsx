import { useRef } from "react";
import { ArrowUpRight, Check, Copy } from "lucide-react";
import type { Profile } from "@/domain/profile-schema";
import { SectionLink } from "./section-navigation";
import { useCopyText } from "./use-copy-text";
import chapter from "./chapter.module.css";
import styles from "./site-footer.module.css";

export function SiteFooter({
  identity,
  withNotes,
}: {
  identity: Profile["identity"];
  withNotes: boolean;
}) {
  const { email, github, linkedin } = identity.contact;
  const address = useRef<HTMLAnchorElement>(null);
  const { copy, status } = useCopyText();
  const mailto = `mailto:${email}`;

  return (
    <footer id="contact" tabIndex={-1} className={styles.footer}>
      <div className={styles.wrap}>
        <div className={styles.end}>
          <div className={styles.contact}>
            <h2 className={chapter.chapter}>
              {withNotes ? "05" : "04"} &nbsp; / &nbsp; Get in touch
            </h2>
            <div className={styles.email}>
              <a ref={address} href={mailto}>
                {email}
              </a>
              <button
                type="button"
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
            <a href={linkedin} target="_blank" rel="noreferrer">
              LinkedIn <ArrowUpRight aria-hidden size="1em" />
            </a>
            <a href={github} target="_blank" rel="noreferrer">
              GitHub <ArrowUpRight aria-hidden size="1em" />
            </a>
          </div>
        </div>
        <div className={styles.base}>
          <span>
            {identity.name} &nbsp; / &nbsp; {identity.location.split(" / ")[0]}
          </span>
          <SectionLink section="top">
            Back to top <span aria-hidden="true">↑</span>
          </SectionLink>
        </div>
      </div>
    </footer>
  );
}
