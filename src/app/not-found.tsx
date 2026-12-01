import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export default function NotFound() {
  return (
    <section className="max-w-xl py-16 select-text">
      <h1 className="font-display text-[clamp(2.25rem,4.5vw,3.5rem)] leading-[1.06] font-medium tracking-[-0.035em] text-[var(--ink-primary)]">
        Page not found
      </h1>
      <p className="mt-4 text-body text-[var(--ink-secondary)]">
        The route you requested does not exist on this exhibition. Return home to explore StarLab,
        shipped work, and design notes.
      </p>
      <div className="mt-7">
        <Link
          href="/"
          className="craft-interactive inline-flex cursor-pointer items-center gap-2 rounded-full bg-[var(--ink-primary)] px-5 py-2.5 text-sm font-medium text-[var(--bg-canvas)] hover:-translate-y-0.5 hover:opacity-90 active:translate-y-0"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Return home</span>
        </Link>
      </div>
    </section>
  );
}
