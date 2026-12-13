import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { GitBranch, X } from "lucide-react";
import type { Profile } from "@/domain/profile-schema";
import { ClayIcon } from "./starlab-art";
import styles from "./file-history.module.css";

type StarLab = Profile["starlab"];
interface ReturnPoint {
  top: number;
  width: number;
  height: number;
}

export function FileHistory({ starlab }: { starlab: StarLab }) {
  const opener = useRef<HTMLButtonElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const origin = useRef<ReturnPoint | null>(null);
  const examples = useMemo(
    () =>
      starlab.workspaces.flatMap((workspace) =>
        workspace.examples.map((file) => ({
          ...file,
          hash: "#example-" + file.path.replace(".md", "").replace("/", "-"),
        })),
      ),
    [starlab],
  );
  const [currentHash, select] = useState("");
  const file = examples.find((item) => item.hash === currentHash);

  useEffect(() => {
    function read() {
      select(window.location.hash);
    }
    read();
    window.addEventListener("popstate", read);
    window.addEventListener("hashchange", read);
    return () => {
      window.removeEventListener("popstate", read);
      window.removeEventListener("hashchange", read);
    };
  }, []);

  useLayoutEffect(() => {
    const panel = dialog.current!;
    if (file) {
      if (!panel.open) {
        origin.current = window.history.state?.exampleReturn ?? null;
        if (!origin.current) {
          document.getElementById("architecture")?.scrollIntoView({ behavior: "instant" });
        }
        panel.showModal();
        panel.scrollTop = 0;
      }
      return undefined;
    }
    if (!panel.open) return undefined;
    panel.close();
    // Wait for native history restoration before returning to the exact control.
    const frame = requestAnimationFrame(() => {
      const point = origin.current;
      if (point && innerWidth === point.width && innerHeight === point.height) {
        window.scrollTo({ top: point.top, behavior: "instant" });
      } else {
        document.getElementById("architecture")?.scrollIntoView({ behavior: "instant" });
      }
      opener.current?.focus({ preventScroll: true });
    });
    return () => cancelAnimationFrame(frame);
  }, [file]);

  function inspect() {
    const exampleReturn = { top: scrollY, width: innerWidth, height: innerHeight };
    const first = examples[0]!;
    window.history.pushState({ exampleReturn }, "", first.hash);
    select(first.hash);
  }
  function dismiss() {
    if (window.history.state?.exampleReturn) {
      window.history.back();
    } else {
      window.history.replaceState(window.history.state, "", "#starlab");
      select("");
    }
  }

  return (
    <>
      <h4>
        <button
          type="button"
          className={styles.opener}
          ref={opener}
          aria-haspopup="dialog"
          onClick={inspect}
        >
          {starlab.coreTitle}
          <small>
            View Git files <span aria-hidden="true">↗</span>
          </small>
        </button>
      </h4>
      <dialog
        ref={dialog}
        className={styles.history}
        aria-labelledby={file && "history-title"}
        aria-describedby={file && "history-label"}
        onKeyDown={(event) => {
          // Some browsers hand Tab to their toolbar at either end of a modal.
          if (event.key !== "Tab") return;
          const buttons = event.currentTarget.querySelectorAll("button");
          const first = buttons[0],
            last = buttons[buttons.length - 1];
          if (event.target === (event.shiftKey ? first : last)) {
            event.preventDefault();
            (event.shiftKey ? last : first)?.focus();
          }
        }}
        onCancel={(event) => {
          event.preventDefault();
          dismiss();
        }}
        onClick={(event) => {
          if (event.target === event.currentTarget) dismiss();
        }}
      >
        {file && (
          <div>
            <div className={styles.header}>
              <span>
                <GitBranch size={18} aria-hidden="true" /> Example Git history
              </span>
              <button type="button" aria-label="Close file history" onClick={dismiss}>
                <X size={20} aria-hidden="true" />
              </button>
            </div>
            <h3 id="history-title">My files, shared across agents</h3>
            <div className={styles.shelf}>
              <div className={styles.index} role="group" aria-label="Example files">
                {examples.map(({ project, kind, topic, hash }) => (
                  <button
                    key={hash}
                    type="button"
                    aria-pressed={file.hash === hash}
                    onClick={() => {
                      window.history.replaceState(window.history.state, "", hash);
                      select(hash);
                    }}
                  >
                    <ClayIcon index={kind === "Skills" ? 5 : 4} className={styles.icon} />
                    <span>
                      {project}
                      <small>{topic}</small>
                    </span>
                  </button>
                ))}
              </div>
              <section
                className={styles.revisions}
                aria-label="Example revisions"
                aria-live="polite"
                aria-atomic="true"
              >
                <strong>
                  {file.kind} · {file.topic}
                </strong>
                <h5>{file.project}</h5>
                <code>
                  <GitBranch size={18} aria-hidden="true" /> {file.path}
                </code>
                <ol>
                  <li>
                    <b>Current version</b>
                    <p>{file.current}</p>
                  </li>
                  <li>
                    <b>Earlier version</b>
                    <p>{file.earlier}</p>
                  </li>
                </ol>
              </section>
            </div>
            <small id="history-label">{starlab.exampleLabel}</small>
          </div>
        )}
      </dialog>
    </>
  );
}
