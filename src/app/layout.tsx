import type { Metadata } from "next";
import type { ReactNode } from "react";

import "./globals.css";

export const metadata: Metadata = {
  title: "Planning Poker",
  description: "A realtime planning poker app powered by Next.js and Supabase Realtime.",
};

type RootLayoutProps = {
  children: ReactNode;
};

export default function RootLayout({ children }: RootLayoutProps) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-[linear-gradient(180deg,#fbf6eb_0%,#f5efe3_100%)] font-serif text-stone-900 antialiased [background-image:radial-gradient(circle_at_top_left,rgba(204,90,44,0.18),transparent_32%),radial-gradient(circle_at_top_right,rgba(24,121,78,0.12),transparent_24%),linear-gradient(180deg,#fbf6eb_0%,#f5efe3_100%)]">
        {children}
      </body>
    </html>
  );
}
