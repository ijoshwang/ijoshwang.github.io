"use client";

import { Activity, useState, type ComponentType, type KeyboardEvent } from "react";
import { ArrowRight, ChevronLeft, ChevronRight, LayoutGrid, ZoomIn, ZoomOut } from "lucide-react";
import type { Exhibit } from "@/domain/profile-schema";
import { WORK_SECTION_LABEL } from "@/domain/site-config";
import { useExhibitNavigation } from "./use-exhibit-navigation";
import { ShowcaseFrame } from "./showcase-frame";
import { Smartisan } from "./smartisan/smartisan";
import { AnnotationPreview } from "./annotation/marks";
import { Annotation } from "./annotation/annotation";
import { Survey } from "./survey/survey";
import { SurveyPreview } from "./survey/preview";
import "./work-gallery.css";

// Native dialogs make the page inert but some browsers still tab into the
// address bar at either end. Wrap those two exits without taking editing keys.
function keepFocus(event: KeyboardEvent<HTMLDialogElement>) {
  if (event.key !== "Tab" || event.defaultPrevented) return;
  const targets = Array.from(
    event.currentTarget.querySelectorAll<HTMLElement>(
      "button, a[href], input, select, textarea, summary, [tabindex], [contenteditable]",
    ),
  ).filter(
    (item) =>
      item.tabIndex >= 0 &&
      !item.matches(":disabled") &&
      // Chrome can report layout boxes for links hidden by a closed disclosure.
      (!item.closest("details:not([open])") || item.matches("summary")) &&
      item.getClientRects().length,
  );
  const first = targets[0];
  const last = targets.at(-1);
  const exit = event.shiftKey ? first : last;
  if (event.target === exit) {
    event.preventDefault();
    (event.shiftKey ? last : first)?.focus();
  }
}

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
  "phone-launch": { Preview: Cover, Detail: Smartisan },
  "ai-annotation": { Preview: AnnotationPreview, Detail: Annotation },
};

export function WorkGallery({ projects }: { projects: readonly Exhibit[] }) {
  const { dialog, content, current, visited, open, browse, dismiss } =
    useExhibitNavigation(projects);
  const index = current ? projects.indexOf(current) : -1;
  const previous = projects[(index - 1 + projects.length) % projects.length];
  const next = projects[(index + 1) % projects.length];

  return (
    <section id="work" tabIndex={-1} aria-labelledby="work-heading" className="work-gallery">
      <div className="work-wrap">
        <p className="work-chapter">02 &nbsp; / &nbsp; Gallery</p>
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
                aria-describedby={`role-${project.slug}`}
                onClick={(event) => open(event, project)}
              >
                <Preview project={project} />
                <div className="work-caption">
                  <h3 id={`title-${project.slug}`}>{project.name}</h3>
                  <p id={`role-${project.slug}`}>{project.role}</p>
                </div>
                <ArrowRight aria-hidden className="work-arrow" />
              </a>
            );
          })}
        </div>
      </div>

      <dialog
        ref={dialog}
        className="work-dialog"
        aria-labelledby={current && `exhibit-${current.slug}`}
        onKeyDown={keepFocus}
        onCancel={(event) => {
          event.preventDefault();
          dismiss();
        }}
      >
        <div className="work-controls">
          <button type="button" onClick={dismiss} aria-label="All work, close project">
            <LayoutGrid size={18} aria-hidden /> All work
          </button>
          {projects.length > 1 && previous && next && (
            <div className="work-pager">
              <button
                type="button"
                aria-label={`Previous project, ${previous.name}`}
                onClick={() => browse(previous)}
              >
                <ChevronLeft size={21} aria-hidden />
              </button>
              <span aria-live="polite">
                {String(index + 1).padStart(2, "0")} &nbsp;/&nbsp;{" "}
                {String(projects.length).padStart(2, "0")}
              </span>
              <button
                type="button"
                aria-label={`Next project, ${next.name}`}
                onClick={() => browse(next)}
              >
                <ChevronRight size={21} aria-hidden />
              </button>
            </div>
          )}
        </div>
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
