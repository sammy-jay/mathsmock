import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";

import "../staff/staff.css";

import PlatformConsole from "@/components/platform/PlatformConsole";
import { Loader } from "@/components/ui";
import { isPlatformOwner } from "@/lib/server/session";

export const metadata: Metadata = { title: "Platform · MathsMock", robots: { index: false } };

export default function PlatformPage() {
  return <Suspense fallback={<Loader label="Loading accounts…" />}><PlatformRoute /></Suspense>;
}

async function PlatformRoute() {
  await connection();
  if (!(await isPlatformOwner())) redirect("/platform/login");
  return <PlatformConsole />;
}
