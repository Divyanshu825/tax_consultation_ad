import type { Metadata } from "next";
import {
  Inter,
  JetBrains_Mono,
  Newsreader,
  Plus_Jakarta_Sans,
} from "next/font/google";
import { Toaster } from "react-hot-toast";
import { MotionConfig } from "framer-motion";
import { ThemeSync } from "@/components/common/ThemeSync";
import { CustomCursor } from "@/components/common/CustomCursor";
import { SITE_CONFIG } from "@/config/site";
import "./globals.css";

const newsreader = Newsreader({
  variable: "--font-serif",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
  display: "swap",
});

const plusJakarta = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
  weight: ["500", "600", "700", "800"],
  display: "swap",
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: SITE_CONFIG.defaultTitle,
    template: "%s | TaxPeCharcha",
  },
  description: SITE_CONFIG.description,
};

const themeInitScript = `
(function() {
  try {
    var stored = localStorage.getItem('tpc-theme');
    var prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    var resolved = (stored === 'dark' || stored === 'light') ? stored : (prefersDark ? 'dark' : 'light');
    var root = document.documentElement;
    if (resolved === 'dark') root.classList.add('dark');
    else root.classList.remove('dark');
    root.setAttribute('data-theme', resolved);
    root.style.colorScheme = resolved;
  } catch (e) {}
})();
`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${newsreader.variable} ${plusJakarta.variable} ${inter.variable} ${jetbrainsMono.variable}`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="min-h-screen bg-background text-foreground font-sans antialiased selection:bg-primary/15 selection:text-primary">
        <MotionConfig reducedMotion="user">
          <ThemeSync />
          <CustomCursor />
          <div className="mx-auto min-h-screen w-full max-w-[1920px] bg-background">
            {children}
          </div>
          <Toaster
            position="bottom-right"
            toastOptions={{
              duration: 4000,
              style: {
                background: "var(--surface)",
                color: "var(--text)",
                border: "1px solid var(--border-strong)",
                borderRadius: "6px",
                fontSize: "0.8125rem",
                boxShadow: "0 12px 30px -10px rgba(8, 14, 28, 0.18)",
              },
            }}
          />
        </MotionConfig>
      </body>
    </html>
  );
}
