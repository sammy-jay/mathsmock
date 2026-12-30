import type { Metadata } from "next";

import ForgotForm from "@/components/ForgotForm";

export const metadata: Metadata = { title: "Forgotten password · MathsMock", robots: { index: false } };

export default function ForgotPage() {
  return <ForgotForm />;
}
