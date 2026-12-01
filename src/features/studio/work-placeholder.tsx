import type { PlaceholderMotif } from "@/domain/profile-schema";

interface WorkPlaceholderProps {
  label: string;
  detail: string;
  motif: PlaceholderMotif;
}

/**
 * Architectural gallery placeholder plate used while real product screenshots or
 * clean-desk clips are in preparation (honest status, zero fake UI mockups).
 */
export function WorkPlaceholder({ label, detail, motif }: WorkPlaceholderProps) {
  return (
    <div className="relative flex h-full w-full flex-col items-center justify-center overflow-hidden p-6 text-center sm:p-8">
      {/* Subtle architectural corner registration marks */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute top-4 left-4 h-3 w-3 border-t border-l border-[var(--border-strong)]"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute top-4 right-4 h-3 w-3 border-t border-r border-[var(--border-strong)]"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute bottom-4 left-4 h-3 w-3 border-b border-l border-[var(--border-strong)]"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute right-4 bottom-4 h-3 w-3 border-r border-b border-[var(--border-strong)]"
      />

      {/* Minimal abstract geometric motif (clearly architectural, never a fake screenshot) */}
      <svg
        aria-hidden="true"
        viewBox="0 0 220 96"
        className="pointer-events-none h-20 w-44 text-[var(--border-strong)] sm:h-24 sm:w-52"
      >
        {motif === "workspace" && (
          <g fill="none" stroke="currentColor" strokeWidth="1.2">
            <rect x="26" y="14" width="168" height="68" rx="10" strokeDasharray="4 4" />
            <line x1="94" y1="14" x2="94" y2="82" strokeOpacity="0.65" />
            <circle cx="60" cy="48" r="16" stroke="var(--accent-coding)" strokeOpacity="0.6" />
            <line
              x1="112"
              y1="38"
              x2="174"
              y2="38"
              stroke="var(--accent-shared)"
              strokeOpacity="0.55"
            />
            <line x1="112" y1="50" x2="160" y2="50" strokeOpacity="0.55" />
            <line x1="112" y1="62" x2="144" y2="62" strokeOpacity="0.4" />
          </g>
        )}

        {motif === "lens" && (
          <g fill="none" stroke="currentColor" strokeWidth="1.2">
            <circle cx="110" cy="48" r="32" strokeDasharray="4 4" />
            <circle cx="110" cy="48" r="18" stroke="var(--accent-os)" strokeOpacity="0.65" />
            <line x1="36" y1="48" x2="72" y2="48" strokeOpacity="0.55" />
            <line x1="148" y1="48" x2="184" y2="48" strokeOpacity="0.55" />
            <circle cx="110" cy="48" r="3.5" fill="var(--accent-os)" stroke="none" opacity="0.75" />
          </g>
        )}

        {motif === "capture" && (
          <g fill="none" stroke="currentColor" strokeWidth="1.2">
            <rect x="44" y="18" width="132" height="60" rx="8" strokeDasharray="4 4" />
            <path
              d="M 68 62 C 92 56, 108 36, 146 34"
              stroke="var(--accent-shared)"
              strokeWidth="1.5"
              strokeOpacity="0.7"
            />
            <circle
              cx="68"
              cy="62"
              r="3"
              fill="var(--accent-coding)"
              stroke="none"
              opacity="0.75"
            />
            <circle
              cx="146"
              cy="34"
              r="3.5"
              fill="var(--accent-shared)"
              stroke="none"
              opacity="0.8"
            />
          </g>
        )}
      </svg>

      <div className="mt-3 max-w-[34ch] select-text">
        <p className="font-mono text-sm font-medium tracking-[-0.01em] text-[var(--ink-primary)]">
          {label}
        </p>
        <p className="mt-1 text-sm text-[var(--ink-muted)]">{detail}</p>
      </div>
    </div>
  );
}
