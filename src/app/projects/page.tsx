import type { Metadata } from "next";
import { SectionRedirect } from "@/features/studio/section-redirect";

export const metadata: Metadata = {
  title: "Work",
  alternates: { canonical: "/" },
};

export default function ProjectsRedirectPage() {
  return <SectionRedirect targetHash="/#work" label="Selected work" />;
}
