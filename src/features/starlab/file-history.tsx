import { useMemo, useState } from "react";
import { exampleFiles } from "@/domain/starlab";
import { GitBranch, X } from "lucide-react";
import { useDetailHash } from "../use-detail-hash";
import type { Profile } from "@/domain/profile-schema";
import { ClayIcon, fileSprite } from "./starlab-art";
import styles from "./file-history.module.css";

type StarLab = Profile["starlab"];

export function FileHistory({ starlab }: { starlab: StarLab }) {
  const examples = useMemo(() => exampleFiles(starlab), [starlab]);
  const [currentHash, select] = useState("");
  const file = examples.find((item) => item.hash === currentHash);

  const { open, browse, dismiss, handlers } = useDetailHash({
    select,
    openerId: file && "inspect-files",
    fallbackHash: "#starlab",
    anchorId: "architecture",
  });

  return (
    <>
      <h4>
        <button
          type="button"
          className={styles.opener}
          id="inspect-files"
          aria-haspopup="dialog"
          onClick={(event) => open(examples[0]!.hash, event.currentTarget)}
        >
          {starlab.coreTitle}
          <small>
            View Git files <span aria-hidden="true">↗</span>
          </small>
        </button>
      </h4>
      <dialog
        {...handlers}
        className={styles.history}
        aria-labelledby={file && "history-title"}
        aria-describedby={file && "history-label"}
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
              <button
                type="button"
                className="icon-button"
                aria-label="Close file history"
                onClick={dismiss}
              >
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
                    onClick={() => browse(hash)}
                  >
                    <ClayIcon index={fileSprite(kind)} className={styles.icon} />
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
