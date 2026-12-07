import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { PROFILE } from "@/domain/profile-data";

export const metadata: Metadata = {
  title: "About",
  description: PROFILE.about.intro,
  alternates: { canonical: "/about/" },
};

export default function AboutPage() {
  const { about, identity } = PROFILE;

  return (
    <div className="mx-auto max-w-4xl pt-8 pb-8 sm:pt-12">
      <Link
        href="/"
        className="craft-color inline-flex items-center gap-1.5 text-sm font-medium text-[var(--ink-muted)] hover:text-[var(--ink-primary)]"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        <span>Back to home</span>
      </Link>

      <header className="mt-8 max-w-[60ch] select-text">
        <h1 className="font-display text-[clamp(2rem,4vw,3rem)] leading-[1.08] font-semibold tracking-[-0.035em] text-[var(--ink-primary)]">
          {about.headline}
        </h1>
        <p className="mt-4 text-body text-[var(--ink-secondary)] sm:text-[1.0625rem]">
          {about.intro}
        </p>
      </header>

      <section aria-label="Builder journey" className="mt-12 sm:mt-14">
        <ol className="divide-y divide-[var(--border-subtle)] border-y border-[var(--border-subtle)]">
          {about.eras.map((era, index) => (
            <li
              key={era.id}
              className="grid grid-cols-1 gap-3 py-7 select-text sm:grid-cols-12 sm:gap-8 sm:py-8"
            >
              <div className="sm:col-span-4">
                <p className="font-mono text-sm font-medium text-[var(--accent-coding)]">
                  0{index + 1} · {era.period}
                </p>
                <p className="mt-1 text-body font-semibold text-[var(--ink-primary)]">{era.role}</p>
                <p className="mt-2 font-mono text-sm text-[var(--ink-muted)]">{era.signal}</p>
              </div>

              <div className="sm:col-span-8">
                <h2 className="text-body font-semibold text-[var(--ink-primary)]">{era.title}</h2>
                <p className="mt-2 max-w-[58ch] text-body text-[var(--ink-secondary)]">
                  {era.summary}
                </p>
              </div>
            </li>
          ))}
        </ol>

        <div className="mt-8 flex flex-wrap items-center gap-5 text-sm text-[var(--ink-secondary)] select-text">
          <span>Full employer timeline and resume details:</span>
          <a
            href={identity.contact.linkedin}
            target="_blank"
            rel="noreferrer"
            className="craft-color inline-flex items-center gap-1 font-medium text-[var(--accent-coding)] hover:underline hover:underline-offset-4"
          >
            <span>LinkedIn</span>
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
        </div>
      </section>
    </div>
  );
}
