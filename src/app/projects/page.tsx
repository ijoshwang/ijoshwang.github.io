import type { Metadata } from "next";
import { WORK_SECTION_LABEL } from "@/domain/site-config";
import { SectionRedirect } from "@/features/studio/section-redirect";

export const metadata: Metadata = {
  title: WORK_SECTION_LABEL,
  alternates: { canonical: "/" },
};

export default function ProjectsRedirectPage() {
  return <SectionRedirect targetHash="/#work" label={WORK_SECTION_LABEL} />;
}
