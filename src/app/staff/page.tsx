import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";

import "./staff.css";

import StaffDashboard from "@/components/staff/StaffDashboard";
import { Loader } from "@/components/ui";
import { findStaff } from "@/lib/server/session";

export const metadata: Metadata = { title: "Dashboard · MathsMock" };

export default function StaffPage() {
  return <Suspense fallback={<Loader label="Loading your dashboard…" />}><StaffRoute /></Suspense>;
}

async function StaffRoute() {
  await connection();
  if (!(await findStaff())) redirect("/staff/login");
  return <StaffDashboard />;
}
