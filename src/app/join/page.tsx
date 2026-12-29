import type { Metadata } from "next";

import JoinForm from "@/components/JoinForm";

export const metadata: Metadata = { title: "Set your password · MathsMock", robots: { index: false }, referrer: "no-referrer" };

export default function JoinPage() {
  return <JoinForm />;
}
