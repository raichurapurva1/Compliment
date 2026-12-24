import type { Metadata, Viewport } from "next";
import { Figtree, Gloock, Kalam } from "next/font/google";
import "./globals.css";

const figtree = Figtree({ subsets: ["latin"], variable: "--font-figtree" });
const gloock = Gloock({ subsets: ["latin"], weight: "400", variable: "--font-gloock" });
// Kalam also covers Devanagari, so a letter in Hindi or Marathi keeps the handwriting.
const kalam = Kalam({ subsets: ["latin", "devanagari"], weight: ["300", "400"], variable: "--font-kalam" });

export const metadata: Metadata = {
  title: { default: "Tinselbound: a Christmas card they unwrap", template: "%s · Tinselbound" },
  description: "Wrap your photos, your song and a letter into a Christmas card that opens like a present, in any phone browser.",
};
export const viewport: Viewport = { themeColor: "#17392e" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${figtree.variable} ${gloock.variable} ${kalam.variable}`}>
      <body>{children}</body>
    </html>
  );
}
