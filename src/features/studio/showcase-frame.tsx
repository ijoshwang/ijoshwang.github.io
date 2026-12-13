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
  children: ReactNode;
}

export function ShowcaseFrame({
  project,
  origin,
  unavailable,
  credits,
  choices,
  children,
}: FrameProps) {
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
        <RelatedNotes exhibit={project.slug} />
        {choices}
      </div>
      <div className="exhibit-stage">
        {unavailable ? (
          <p className="work-unavailable" role="status">
            Preview unavailable
          </p>
        ) : (
          children
        )}
      </div>
      <details
        open={unavailable || undefined}
        className="exhibit-details"
        onToggle={(event) => {
          if (!unavailable && event.currentTarget.open)
            event.currentTarget.scrollIntoView({ block: "nearest", behavior: "instant" });
        }}
      >
        <summary>
          My role and the design choice <Plus size={19} aria-hidden />
        </summary>
        <p>{project.role}</p>
        <p>{project.craftNote}</p>
        <p>{project.metricBadge}</p>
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
