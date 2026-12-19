import type { Metadata } from "next";
import localFont from "next/font/local";
import { GoogleAnalytics } from "@next/third-parties/google";
import { PROFILE } from "@/domain/profile-data";
import { formatLlmsTxt, formatProfileJson } from "@/domain/protocol-export";
import { GA_MEASUREMENT_ID, SITE_URL } from "@/domain/site-config";
import { SiteShell } from "@/features/studio/site-shell";
import "./globals.css";

const dmSans = localFont({
  src: "./fonts/dm-sans.woff2",
  weight: "100 1000",
  variable: "--dm-sans",
});

const fraunces = localFont({
  src: "./fonts/fraunces.woff2",
  weight: "100 900",
  variable: "--fraunces",
});

const outfit = localFont({
  src: "./fonts/outfit.woff2",
  weight: "100 900",
  variable: "--outfit",
  preload: false,
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  ...(process.env.LOCAL_PREVIEW ? { robots: { index: false, follow: false } } : {}),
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
    <html lang="en" className={`${dmSans.variable} ${fraunces.variable} ${outfit.variable}`}>
      <body>
        <SiteShell profile={PROFILE} llmsTxt={llmsTxt} profileJson={profileJson}>
          {children}
        </SiteShell>
      </body>
      {process.env.NODE_ENV === "production" && !process.env.LOCAL_PREVIEW ? (
        <GoogleAnalytics gaId={GA_MEASUREMENT_ID} />
      ) : null}
    </html>
  );
}
