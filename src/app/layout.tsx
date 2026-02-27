import type { Metadata } from "next";
import Script from "next/script";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import "@/styles/ui-behaviors.css";
import { Auth0Provider } from "@/components/auth0-provider";

const themeInitScript = `(function(){var t=localStorage.getItem('theme');if(t!=='light'&&t!=='dark'){t=window.matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light';}var c='theme-'+t;document.documentElement.classList.add(c);document.documentElement.classList.remove(t==='light'?'theme-dark':'theme-light');document.documentElement.setAttribute('data-theme',t);if(document.body){document.body.classList.add(c);document.body.classList.remove(t==='light'?'theme-dark':'theme-light');}})();`;

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Solo Studio - Physical AI Playground",
  description: "Solo Studio : your sleek local-first AI copilot for chat, planning, and media.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${geistSans.variable} ${geistMono.variable}`}>
        <Script id="theme-init" strategy="beforeInteractive" dangerouslySetInnerHTML={{ __html: themeInitScript }} />
        <Auth0Provider>
          {children}
        </Auth0Provider>
      </body>
    </html>
  );
}
