import type { Metadata } from "next";
import { trailBody, trailDisplay, preloadFonts } from "./fonts";
import "./globals.css";
import { Analytics } from "@vercel/analytics/react";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { socialCard } from "../lib/social-card";

const SOCIAL_CARD = socialCard("https://goal-tracker.bookchaowalit.com");

export const metadata: Metadata = {
  title: "Goals | Bookchaowalit",
  description: "Break a goal into steps and tick them off. Saved in this browser only.",
  openGraph: { type: "website", url: "/", title: "Goals | Bookchaowalit", description: "Break a goal into steps and tick them off. Saved in this browser only.", ...SOCIAL_CARD.openGraph },
  twitter: SOCIAL_CARD.twitter,
  metadataBase: new URL("https://goal-tracker.bookchaowalit.com"),
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  preloadFonts(trailBody, trailDisplay);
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
