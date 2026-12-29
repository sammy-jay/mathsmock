import type { Metadata } from "next";

import SignIn from "@/components/SignIn";

export const metadata: Metadata = { title: "Platform sign-in · MathsMock", robots: { index: false } };

export default function PlatformLoginPage() {
  return (
    <SignIn
      action="/api/platform/login"
      fields={[
        { name: "username", label: "Username", autoComplete: "username" },
        { name: "password", label: "Password", type: "password", autoComplete: "current-password" },
      ]}
      line="Every account in one place"
      next="/platform"
      other={{ href: "/staff/login", label: "Teacher sign-in" }}
      support="Schools, teachers and students across the whole of MathsMock."
      title="Platform sign-in"
    >
      For whoever runs MathsMock. Schools, teachers and parents sign in on the teacher page.
    </SignIn>
  );
}
