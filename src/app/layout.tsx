import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "MathsMock — Year 10 Maths & Physics",
  description: "Year 10 Mathematics and Physics practice, progress tracking, and teacher feedback.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
