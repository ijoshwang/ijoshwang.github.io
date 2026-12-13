"use client";

import { useEffect } from "react";
import Link from "next/link";

interface SectionRedirectProps {
  targetHash: string;
  label: string;
}

export function SectionRedirect({ targetHash, label }: SectionRedirectProps) {
  useEffect(() => {
    const destination = new URL(targetHash, window.location.origin);
    destination.search = window.location.search;
    window.location.replace(destination);
  }, [targetHash]);

  return (
    <section className="py-16 select-text">
      <h1 className="font-display text-heading font-semibold tracking-[-0.03em] text-[var(--ink-primary)]">
        Moving to {label}
      </h1>
      <p className="mt-3 text-body text-[var(--ink-secondary)]">
        This page now lives directly on the main exhibition.{" "}
        <Link
          href={targetHash}
          className="craft-color cursor-pointer font-medium text-[var(--accent-coding)] underline underline-offset-4 hover:opacity-80"
        >
          Continue to {label}
        </Link>
      </p>
    </section>
  );
}
