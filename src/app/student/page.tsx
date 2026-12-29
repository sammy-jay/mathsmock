import type { Metadata } from "next";

import StudentApp from "@/components/StudentApp";

import "./student.css";

export const metadata: Metadata = {
  title: "Student sign-in · MathsMock",
};

export default function StudentPage() {
  return <StudentApp />;
}
