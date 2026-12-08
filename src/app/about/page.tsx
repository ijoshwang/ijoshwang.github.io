import type { Metadata } from "next";
import { SectionRedirect } from "@/features/studio/section-redirect";

export const metadata: Metadata = {
  title: "StarLab",
  alternates: { canonical: "/" },
};

export default function AboutRedirectPage() {
  return <SectionRedirect targetHash="/#starlab" label="StarLab" />;
}
