import type { Metadata } from "next";
import { Poppins } from "next/font/google";
import { ClerkProvider } from "@clerk/nextjs";

import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { clerkAppearance } from "@/lib/clerk/appearance";

import "./globals.css";

const poppins = Poppins({
  variable: "--font-poppins",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "biasly News",
  description: "Balanced news coverage, powered by AI.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${poppins.variable} h-full`}>
      {/* Browser extensions (e.g. ColorZilla's cz-shortcut-listen) inject body
          attributes before hydration; this ignores attribute diffs on <body> only. */}
      <body className="min-h-full flex flex-col" suppressHydrationWarning>
        <ClerkProvider appearance={clerkAppearance}>
          <SiteHeader />
          {children}
          <SiteFooter />
        </ClerkProvider>
      </body>
    </html>
  );
}
