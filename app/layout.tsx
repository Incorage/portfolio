import type { Metadata } from "next";
import localFont from "next/font/local";
import { assets } from "@/lib/assets";
import "./globals.css";
import "./portfolio.css";

const inter = localFont({
  src: "./inter-variable.woff2",
  weight: "100 900",
  variable: "--font-inter",
  display: "swap"
});

export const metadata: Metadata = {
  title: "Роман Ушаков - UX/UI-дизайнер",
  description:
    "Портфолио UX/UI-дизайнера: CRM, мобильные сервисы, дизайн-системы и сложные пользовательские сценарии.",
  icons: {
    icon: { url: assets.favicon, type: "image/svg+xml" }
  }
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="ru" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: 'try { const settings = document.documentElement.dataset; if (localStorage.getItem("portfolio-theme") === "light") settings.portfolioTheme = "light"; if (localStorage.getItem("portfolio-motion") === "full") settings.portfolioMotion = "full"; } catch {}' }} />
      </head>
      <body className={`${inter.variable} font-sans antialiased`}>{children}</body>
    </html>
  );
}
