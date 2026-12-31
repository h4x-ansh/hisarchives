import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";
import { AimLock } from "@/components/aim-lock";
import { SiteFooter } from "@/components/site-footer";
import { SiteSong } from "@/components/site-song";

const description = "Every life leaves traces.";

// What shows in the browser tab, and in the preview when someone shares a link.
export const metadata: Metadata = {
  title: { default: "HisArchives", template: "%s · HisArchives" },
  description,
  metadataBase: new URL("https://hisarchives.xyz"),
  openGraph: {
    description,
    siteName: "hisarchives.xyz",
    type: "website",
    images: [{ url: "/share.jpg", width: 1200, height: 630, alt: "Ansh giving a thumbs up in front of a big sun, his name painted across the hills" }],
  },
  twitter: { card: "summary_large_image", description },
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        {children}
        <SiteFooter />
        <AimLock />
        <SiteSong />
      </body>
    </html>
  );
}
