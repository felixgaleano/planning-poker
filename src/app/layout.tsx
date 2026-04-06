import type { Metadata } from "next";
import type { ReactNode } from "react";

import { I18nProvider } from "@/components/I18nProvider";
import { ThemeToggle } from "@/components/ThemeToggle";
import { DEFAULT_LOCALE, translations } from "@/lib/i18n";
import { INITIAL_THEME_SCRIPT } from "@/lib/theme";

import "./globals.css";

export const metadata: Metadata = {
  title: translations[DEFAULT_LOCALE]["app.title"],
  description: translations[DEFAULT_LOCALE]["app.description"],
};

type RootLayoutProps = {
  children: ReactNode;
};

export default function RootLayout({ children }: RootLayoutProps) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: INITIAL_THEME_SCRIPT }} />
      </head>
      <body className="min-h-screen font-serif antialiased">
        <I18nProvider>
          <div className="mx-auto flex w-[min(1180px,calc(100%-2rem))] justify-end pt-4">
            <ThemeToggle />
          </div>
          {children}
        </I18nProvider>
      </body>
    </html>
  );
}
