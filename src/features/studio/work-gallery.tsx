"use client";

import { Activity, useState, type ComponentType } from "react";
import { ArrowRight, X, ZoomIn, ZoomOut } from "lucide-react";
import type { Exhibit } from "@/domain/profile-schema";
import { WORK_SECTION_LABEL } from "@/domain/site-config";
import { useExhibitNavigation } from "./use-exhibit-navigation";
import { ShowcaseFrame } from "./showcase-frame";
import { Smartisan } from "./smartisan/smartisan";
import { JianguoPreview } from "./smartisan/jianguo";
import { AnnotationPreview } from "./annotation/marks";
import { Annotation } from "./annotation/annotation";
import { Survey } from "./survey/survey";
import { SurveyPreview } from "./survey/preview";
import "./work-gallery.css";

function Cover({ project }: { project: Exhibit }) {
  const [failed, setFailed] = useState(false);
  const { media } = project;
  if (failed || !media) return <div className="work-art work-unavailable">Preview unavailable</div>;
  return (
    <div className={`work-art ${project.slug}`}>
      <img
        src={media.src}
        alt={media.alt}
        width={2064}
        height={1290}
        loading="lazy"
        ref={(image) => {
          // A cached failure may predate hydration and its error listener.
          if (image?.complete && !image.naturalWidth) setFailed(true);
        }}
        onError={() => setFailed(true)}
      />
    </div>
  );
}

function WebPilot({ project }: { project: Exhibit }) {
  const [zoom, setZoom] = useState(false);
  const [failed, setFailed] = useState(false);
  const { media } = project;
  return (
    <ShowcaseFrame project={project} origin="Product screenshot" unavailable={failed || !media}>
      {media && (
        <div className="webpilot-capture">
          <button
            type="button"
            className="icon-button"
            aria-label={zoom ? "Zoom out of screenshot" : "Zoom in on screenshot"}
            onClick={() => setZoom(!zoom)}
          >
            {zoom ? <ZoomOut size={20} aria-hidden /> : <ZoomIn size={20} aria-hidden />}
          </button>
          <div
            className="webpilot-window"
            tabIndex={zoom ? 0 : undefined}
            role={zoom ? "region" : undefined}
            aria-label={
              zoom ? "Zoomed screenshot. Scroll to inspect the answer and sources." : undefined
            }
          >
            <img
              src={media.src}
              alt={media.alt}
              width={2064}
              height={1290}
              onError={() => setFailed(true)}
            />
          </div>
        </div>
      )}
    </ShowcaseFrame>
  );
}

type Renderer = ComponentType<{ project: Exhibit }>;

const renderers: Record<Exhibit["slug"], { Preview: Renderer; Detail: Renderer }> = {
  webpilot: { Preview: Cover, Detail: WebPilot },
  "survey-editor": { Preview: SurveyPreview, Detail: Survey },
  "phone-launch": { Preview: JianguoPreview, Detail: Smartisan },
  "ai-annotation": { Preview: AnnotationPreview, Detail: Annotation },
};

export function WorkGallery({ projects }: { projects: readonly Exhibit[] }) {
  const { handlers, content, current, visited, open, dismiss } = useExhibitNavigation(projects);

  return (
    <section id="work" tabIndex={-1} aria-labelledby="work-heading" className="work-gallery">
      <div className="work-wrap">
        <p className="work-chapter">Gallery</p>
        <h2 id="work-heading">{WORK_SECTION_LABEL}</h2>
        <div className="work-grid">
          {projects.map((project) => {
            const { Preview } = renderers[project.slug];
            return (
              <a
                key={project.slug}
                id={`card-${project.slug}`}
                href={`#${project.slug}`}
                className="work-card"
                aria-haspopup="dialog"
                aria-labelledby={`title-${project.slug}`}
                aria-describedby={`caption-${project.slug} period-${project.slug}`}
                onClick={open}
              >
                <Preview project={project} />
                <div className="work-caption">
                  <div className="work-title">
                    <h3 id={`title-${project.slug}`}>{project.name}</h3>
                    <span id={`period-${project.slug}`}>{project.period}</span>
                  </div>
                  <p id={`caption-${project.slug}`}>{project.tagline}</p>
                </div>
                <ArrowRight aria-hidden className="work-arrow" />
              </a>
            );
          })}
        </div>
      </div>

      <dialog
        {...handlers}
        className="work-dialog"
        aria-labelledby={current && `exhibit-${current.slug}`}
      >
        <button
          type="button"
          className="work-close icon-button"
          onClick={dismiss}
          aria-label="Close project"
        >
          <X size={25} aria-hidden />
        </button>
        <div
          className="work-scroll"
          role="region"
          aria-label="Project details"
          ref={content}
          tabIndex={0}
        >
          {/* Load each exhibit on first open. Hide it between visits to preserve edits and pause effects. */}
          {visited.map((project) => {
            const { Detail } = renderers[project.slug];
            return (
              <Activity key={project.slug} mode={project === current ? "visible" : "hidden"}>
                <Detail project={project} />
              </Activity>
            );
          })}
        </div>
      </dialog>
    </section>
  );
}
