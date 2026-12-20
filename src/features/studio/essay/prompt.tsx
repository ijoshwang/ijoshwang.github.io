"use client";

import { useRef, type ReactNode } from "react";
import { Check, Copy } from "lucide-react";
import { useCopyText } from "../use-copy-text";

export function Prompt({
  number,
  label,
  children,
}: {
  number: number;
  label: string;
  children: ReactNode;
}) {
  const quote = useRef<HTMLQuoteElement>(null);
  const { copy, status } = useCopyText();
  const id = "prompt-text-" + number;
  const Icon = status === "copied" ? Check : Copy;
  return (
    <div className="prompt" id={"prompt-" + number}>
      <div className="toolbar">
        <span className="flag">
          <svg
            viewBox="0 0 22 22"
            aria-hidden="true"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.65"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M3.5 3.75h15a1.5 1.5 0 0 1 1.5 1.5V14a1.5 1.5 0 0 1-1.5 1.5H10L5 19v-3.5H3.5A1.5 1.5 0 0 1 2 14V5.25a1.5 1.5 0 0 1 1.5-1.5Z" />
            <path d="m6 7 2.5 2.5L6 12m5.5-.5h4" />
          </svg>
          <span id={"prompt-label-" + number}>Prompt · {label}</span>
        </span>
        <button
          className="copy"
          type="button"
          aria-label={"Copy prompt " + number}
          aria-describedby={"prompt-label-" + number}
          aria-controls={id}
          data-copied={status === "copied" || undefined}
          onClick={() => void copy(quote.current)}
        >
          <Icon size={16} aria-hidden="true" />
          <span role="status">
            {status === "copied" ? "Copied" : status === "manual" ? "Select & copy" : "Copy"}
          </span>
        </button>
      </div>
      <blockquote id={id} ref={quote}>
        {children}
      </blockquote>
    </div>
  );
}
