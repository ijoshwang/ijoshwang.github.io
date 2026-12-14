import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { GoogleAnalytics } from "@next/third-parties/google";
import { PROFILE } from "@/domain/profile-data";
import { formatLlmsTxt, formatProfileJson } from "@/domain/protocol-export";
import { GA_MEASUREMENT_ID, SITE_URL } from "@/domain/site-config";
import { SiteShell } from "@/features/studio/site-shell";
import "./globals.css";

const geist = Geist({
  subsets: ["latin"],
  variable: "--font-geist",
  display: "swap",
});

const geistMono = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-geist-mono",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: `${PROFILE.identity.name} | ${PROFILE.identity.role}`,
    template: `%s | ${PROFILE.identity.name}`,
  },
  description: PROFILE.identity.heroSubheadline,
  openGraph: {
    title: `${PROFILE.identity.name} | ${PROFILE.identity.role}`,
    description: PROFILE.identity.heroSubheadline,
    url: SITE_URL,
    siteName: PROFILE.identity.name,
    type: "website",
  },
  alternates: {
    canonical: "/",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const llmsTxt = formatLlmsTxt(PROFILE);
  const profileJson = formatProfileJson(PROFILE);

  return (
    <html lang="en" className={`${geist.variable} ${geistMono.variable}`}>
      <body>
        <SiteShell profile={PROFILE} llmsTxt={llmsTxt} profileJson={profileJson}>
          {children}
        </SiteShell>
      </body>
      {process.env.NODE_ENV === "production" ? <GoogleAnalytics gaId={GA_MEASUREMENT_ID} /> : null}
    </html>
  );
}
