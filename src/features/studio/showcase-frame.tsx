import { ArrowUpRight, Plus } from "lucide-react";
import type { ReactNode } from "react";
import type { ProjectItem } from "@/domain/profile-schema";
import { RelatedNotes } from "./notes";

import "./showcase-frame.css";

interface FrameProps {
  project: ProjectItem;
  origin: string;
  unavailable?: boolean;
  credits?: ReactNode;
  choices?: ReactNode;
  storyTitle?: string;
  children: ReactNode;
}

export function ShowcaseFrame({
  project,
  origin,
  unavailable,
  credits,
  choices,
  storyTitle = "My role and the design choice",
  children,
}: FrameProps) {
  const stage = (
    <div className="exhibit-stage">
      {unavailable ? (
        <p className="work-unavailable" role="status">
          Preview unavailable
        </p>
      ) : (
        children
      )}
    </div>
  );

  return (
    <article className="exhibit">
      <div className="exhibit-heading">
        <p className="exhibit-origin">
          {origin} · {project.period}
        </p>
        <h2 id={`exhibit-${project.slug}`} aria-live="polite">
          {project.name}
        </h2>
        <p className="exhibit-guide" aria-live="polite">
          {project.summary}
        </p>
        {project.metricCaption && (
          <p className="exhibit-result">
            <strong>{project.metricBadge}</strong>
            <span>{project.metricCaption}</span>
          </p>
        )}
        <RelatedNotes exhibit={project.slug} />
      </div>
      {choices ? (
        <div className="exhibit-stage-wrap">
          <div className="exhibit-stage-bar">{choices}</div>
          {stage}
        </div>
      ) : (
        stage
      )}
      <details
        open={unavailable || undefined}
        className="exhibit-details"
        onToggle={(event) => {
          if (!unavailable && event.currentTarget.open)
            event.currentTarget.scrollIntoView({ block: "nearest", behavior: "instant" });
        }}
      >
        <summary>
          {storyTitle} <Plus size={19} aria-hidden />
        </summary>
        <p>{project.role}</p>
        <p>{project.craftNote}</p>
        {!project.metricCaption && <p>{project.metricBadge}</p>}
        {credits}
        {project.links.map(({ label, href }) => (
          <a key={href} href={href} target="_blank" rel="noreferrer">
            {label} <ArrowUpRight size={15} aria-hidden />
          </a>
        ))}
      </details>
    </article>
  );
}
