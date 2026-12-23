import type { Metadata } from "next";
import { Barlow, Barlow_Condensed } from "next/font/google";
import "./globals.css";
import { Analytics } from "@vercel/analytics/react";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { socialCard } from "../lib/social-card";

// The font variables sit on <html>: the trail tokens (app/trail.css) live on :root and read them from there.
// Barlow for reading and controls; Barlow Condensed, trail-sign capitals, for the brand, headings and buttons.
const trailBody = Barlow({ variable: "--font-trail-body", subsets: ["latin"], weight: ["400", "500", "600"] });
const trailDisplay = Barlow_Condensed({ variable: "--font-trail-display", subsets: ["latin"], weight: ["600", "700"] });

const SOCIAL_CARD = socialCard("https://goal-tracker.bookchaowalit.com");

export const metadata: Metadata = {
  title: "Goals | Bookchaowalit",
  description: "Break a goal into steps and tick them off. Saved in this browser only.",
  openGraph: { type: "website", url: "/", title: "Goals | Bookchaowalit", description: "Break a goal into steps and tick them off. Saved in this browser only.", ...SOCIAL_CARD.openGraph },
  twitter: SOCIAL_CARD.twitter,
  metadataBase: new URL("https://goal-tracker.bookchaowalit.com"),
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${trailBody.variable} ${trailDisplay.variable}`}>
      <body>
        <Analytics />
        <SpeedInsights />
        {children}
      </body>
    </html>
  );
}
