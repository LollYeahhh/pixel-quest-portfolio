/**
 * Root layout: loads the three pixel fonts from the design system and
 * exposes them as CSS variables used in globals.css.
 */
import type { Metadata } from "next";
import { Jersey_10, Pixelify_Sans, Press_Start_2P } from "next/font/google";
import "./globals.css";

const jersey = Jersey_10({ weight: "400", subsets: ["latin"], variable: "--font-jersey" });
const press = Press_Start_2P({ weight: "400", subsets: ["latin"], variable: "--font-press" });
const pixelify = Pixelify_Sans({
  weight: ["400", "600"],
  subsets: ["latin"],
  variable: "--font-pixelify",
});

export const metadata: Metadata = {
  title: "Erik Widianto · Pixel Quest Portfolio",
  description: "UI/UX and frontend portfolio of Erik Widianto.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${jersey.variable} ${press.variable} ${pixelify.variable}`}>
      {/* suppressHydrationWarning: browser extensions (e.g. ColorZilla) add
          attributes to <body> before React loads; this only ignores <body>'s own attributes. */}
      <body className="min-h-screen antialiased" suppressHydrationWarning>
        {children}
      </body>
    </html>
  );
}
