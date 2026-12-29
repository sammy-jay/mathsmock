import type { Metadata } from "next";

import AccessForm from "@/components/AccessForm";

export const metadata: Metadata = {
  title: "Get MathsMock for your school, centre or family",
  description: "Ask for a private MathsMock account for your school, tutorial centre or children.",
};

export default function StartPage() {
  return <AccessForm />;
}
