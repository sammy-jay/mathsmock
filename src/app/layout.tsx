import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";

import { MotionRoot } from "@/components/motion";

import "./globals.css";

// Self-hosted so that every device shows the same characters. This cut of Inter
// keeps the superscripts, subscripts, Greek and operators that Google's subsets
// drop. The STIX maths face fills in the few symbols Inter doesn't have.
const inter = localFont({
  src: "./fonts/Inter.woff2",
  variable: "--font-inter",
  weight: "100 900",
  display: "swap",
});
const schibsted = localFont({
  src: "./fonts/SchibstedGrotesk.woff2",
  variable: "--font-schibsted",
  weight: "400 900",
  display: "swap",
});
const stixMath = localFont({
  src: "./fonts/STIXTwoMath.woff2",
  variable: "--font-stix-math",
  weight: "400",
  display: "swap",
  preload: false,
  adjustFontFallback: false,
});

export const metadata: Metadata = {
  title: "MathsMock: proctored exams for schools, tutorial centres and parents",
  description:
    "Set timed, proctored exams for your own students. Enrol teachers and classes, watch exams live, mark written answers and see which topics need work.",
};
export const viewport: Viewport = { themeColor: "#2540f0" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" data-scroll-behavior="smooth" className={`${inter.variable} ${schibsted.variable} ${stixMath.variable}`}>
      <body><MotionRoot>{children}</MotionRoot></body>
    </html>
  );
}
