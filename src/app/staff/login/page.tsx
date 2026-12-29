import type { Metadata } from "next";

import SignIn from "@/components/SignIn";

export const metadata: Metadata = { title: "Teacher sign-in · MathsMock" };

export default function StaffLoginPage() {
  return (
    <SignIn
      action="/api/staff/login"
      fields={[
        { name: "email", label: "Email", type: "email", autoComplete: "username" },
        { name: "password", label: "Password", type: "password", autoComplete: "current-password" },
      ]}
      footer="Forgotten your password, or never set one? Ask whoever manages MathsMock at your school for a new sign-in link."
      line="See the whole class at a glance"
      next="/staff"
      other={{ href: "/student", label: "Student sign-in" }}
      support="Set exams, watch them live and see who needs help next."
      title="Teacher sign-in"
    >
      For school owners, teachers, tutors and parents.
    </SignIn>
  );
}
