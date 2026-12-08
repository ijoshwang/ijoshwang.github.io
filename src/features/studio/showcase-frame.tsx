import type { ProjectMedia } from "@/domain/profile-schema";
import { WorkPlaceholder } from "./work-placeholder";

interface ShowcaseFrameProps {
  media: ProjectMedia;
  aspectClassName?: string;
}

/**
 * Unified Gallery Frame Wrapper (see docs/media-workflow.md).
 * Renders framed screenshots, silent looping video clips, or an honest architectural
 * coming-soon plate with consistent borders and automatic light/dark harmony.
 */
export function ShowcaseFrame({ media, aspectClassName = "aspect-[16/10]" }: ShowcaseFrameProps) {
  const isImage = media.kind === "image";

  return (
    <div
      className={`desk-dot-surface relative overflow-hidden rounded-[20px] border border-[var(--border-subtle)] ${isImage ? "bg-[var(--surface-subtle)] p-3.5 sm:p-5" : `bg-[var(--surface-elevated)] ${aspectClassName}`}`}
      style={{ boxShadow: "var(--shadow-card)" }}
    >
      <div
        aria-hidden="true"
        className="stage-aura-wash pointer-events-none absolute inset-x-0 top-0 h-32 opacity-70"
      />

      <div
        className={`relative z-10 w-full ${isImage ? `${aspectClassName} overflow-hidden rounded-[12px] border border-[var(--border-strong)] bg-[var(--surface-elevated)] shadow-[var(--shadow-dock)]` : "h-full"}`}
      >
        {media.kind === "image" ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={media.src}
            alt={media.alt}
            loading="lazy"
            className="h-full w-full object-contain"
          />
        ) : media.kind === "video" ? (
          <video
            src={media.src}
            aria-label={media.alt}
            autoPlay
            loop
            muted
            playsInline
            className="h-full w-full object-cover"
          />
        ) : (
          <WorkPlaceholder
            label={media.placeholderLabel}
            detail={media.placeholderDetail}
            motif={media.motif}
          />
        )}
      </div>
    </div>
  );
}
