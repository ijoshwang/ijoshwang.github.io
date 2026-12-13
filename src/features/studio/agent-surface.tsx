"use client";

import { useRef, useState } from "react";
import { useCopyText } from "./use-copy-text";
import { Check, Copy, FileCode2, FileText } from "lucide-react";
import { SITE_URL } from "@/domain/site-config";

interface AgentSurfaceProps {
  llmsTxt: string;
  profileJson: string;
  initialFormat?: "llms" | "json";
  onReturnToHuman: () => void;
}

export function AgentSurface({
  llmsTxt,
  profileJson,
  initialFormat = "llms",
  onReturnToHuman,
}: AgentSurfaceProps) {
  const [format, setFormat] = useState<"llms" | "json">(initialFormat);
  const payload = useRef<HTMLElement>(null);
  const { copy, status, reset } = useCopyText();

  const activeContent = format === "llms" ? llmsTxt : profileJson;
  const activeEndpoint = format === "llms" ? "/llms.txt" : "/profile.json";

  return (
    <section
      aria-label="Agent protocol view"
      className="mx-auto max-w-5xl pt-10 pb-28 sm:px-8 sm:pt-14"
    >
      <div className="flex flex-col justify-between gap-4 border-b border-[var(--border-subtle)] pb-8 sm:flex-row sm:items-end">
        <div className="max-w-[60ch] min-w-0 [overflow-wrap:anywhere]">
          <h1 className="font-display text-[clamp(2.25rem,4.5vw,3.5rem)] leading-[1.06] font-semibold tracking-[-0.035em] text-[var(--ink-primary)]">
            Machine-readable profile
          </h1>
          <p className="mt-3 text-body text-[var(--ink-secondary)]">
            Generated from the exact Zod-validated TypeScript schema behind this exhibition, built
            for AI agents and direct terminal inspection.
          </p>
        </div>

        <button
          type="button"
          onClick={onReturnToHuman}
          className="craft-interactive inline-flex shrink-0 cursor-pointer items-center justify-center rounded-full border border-[var(--border-strong)] bg-[var(--surface-elevated)] px-4 py-2 text-sm font-medium text-[var(--ink-primary)] hover:-translate-y-0.5 hover:bg-[var(--surface-hover)] active:translate-y-0"
        >
          Return to Human view
        </button>
      </div>

      <div className="mt-8 overflow-hidden rounded-[16px] border border-[var(--border-strong)] bg-[var(--surface-elevated)]">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-subtle)] bg-[var(--surface-subtle)]/70 px-4 py-3 sm:px-5">
          <div
            role="tablist"
            aria-label="Protocol format"
            className="inline-flex flex-wrap items-center rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-elevated)] p-0.5"
          >
            <button
              type="button"
              role="tab"
              aria-selected={format === "llms"}
              onClick={() => {
                reset();
                setFormat("llms");
              }}
              className={`craft-color inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-1 font-mono text-sm ${
                format === "llms"
                  ? "bg-[var(--ink-primary)] font-medium text-[var(--bg-canvas)]"
                  : "text-[var(--ink-secondary)] hover:bg-[var(--surface-hover)] hover:text-[var(--ink-primary)]"
              }`}
            >
              <FileText className="h-3.5 w-3.5" />
              /llms.txt
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={format === "json"}
              onClick={() => {
                reset();
                setFormat("json");
              }}
              className={`craft-color inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-1 font-mono text-sm ${
                format === "json"
                  ? "bg-[var(--ink-primary)] font-medium text-[var(--bg-canvas)]"
                  : "text-[var(--ink-secondary)] hover:bg-[var(--surface-hover)] hover:text-[var(--ink-primary)]"
              }`}
            >
              <FileCode2 className="h-3.5 w-3.5" />
              /profile.json
            </button>
          </div>

          <div className="flex items-center gap-4">
            <code className="hidden font-mono text-sm text-[var(--ink-muted)] md:inline">
              curl -s {SITE_URL}
              {activeEndpoint}
            </code>
            <button
              type="button"
              onClick={() => void copy(payload.current)}
              className="craft-interactive inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[var(--border-strong)] bg-[var(--surface-elevated)] px-3.5 py-1.5 text-sm font-medium text-[var(--ink-primary)] hover:-translate-y-0.5 hover:bg-[var(--surface-hover)] active:translate-y-0"
            >
              {status === "copied" ? (
                <>
                  <Check className="h-4 w-4 text-[var(--accent-shared)]" />
                  Copied
                </>
              ) : (
                <>
                  <Copy className="h-4 w-4 text-[var(--ink-muted)]" />
                  Copy payload
                </>
              )}
            </button>
          </div>
        </div>

        <div role="status" className="px-4 text-sm">
          {status === "manual" && "Text selected. Use Copy or press ⌘C or Ctrl+C."}
        </div>
        <pre className="max-h-[65vh] overflow-auto whitespace-pre-wrap [overflow-wrap:anywhere] p-5 font-mono text-sm leading-6 text-[var(--ink-primary)] sm:p-6">
          <code ref={payload}>{activeContent}</code>
        </pre>
      </div>
    </section>
  );
}
