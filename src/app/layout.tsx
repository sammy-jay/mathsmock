import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";

// Self-hosted so that every device shows the same characters. The exam faces
// include superscripts, subscripts and operators that Google's subsets drop.
const lexend = localFont({
  src: "./fonts/Lexend.woff2",
  variable: "--font-lexend",
  weight: "100 900",
  display: "swap",
});
const stixText = localFont({
  src: "./fonts/STIXTwoText.woff2",
  variable: "--font-stix-text",
  weight: "400 700",
  display: "swap",
  preload: false,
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

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${lexend.variable} ${stixText.variable} ${stixMath.variable}`}>
      <body>{children}</body>
    </html>
  );
}
