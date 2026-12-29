"use client";

import { Building2, GraduationCap, LayoutDashboard, Plus, Users } from "lucide-react";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";

import Finder, { type FinderItem } from "@/components/Finder";
import AccountsView, { CreateAccount, ManageAccount } from "@/components/platform/AccountsView";
import OverviewView from "@/components/platform/OverviewView";
import { EVERYONE } from "@/components/platform/people";
import { type Change, type LinkOffer, type PlatformTab } from "@/components/platform/shared";
import StudentsView from "@/components/platform/StudentsView";
import TeachersView from "@/components/platform/TeachersView";
import ShareLink, { joinUrl } from "@/components/ShareLink";
import Shell, { type ShellItem } from "@/components/Shell";
import { Dialog, Notice, type NoticeState } from "@/components/ui";
import { useHashTab } from "@/lib/hooks/use-hash-tab";
import { useNow } from "@/lib/hooks/use-now";
import { KIND_LABEL } from "@/lib/labels";
import { messageOf, request, RequestError } from "@/lib/request";
import type { AccessRequest, PlatformData } from "@/lib/types";

const TABS: ShellItem<PlatformTab>[] = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "accounts", label: "Accounts", icon: Building2 },
  { id: "teachers", label: "Teachers", icon: GraduationCap },
  { id: "students", label: "Students", icon: Users },
];
const TAB_IDS = TABS.map((tab) => tab.id);
const REFRESH_MS = 60_000;

type Open = { name: "create"; from?: AccessRequest } | { name: "manage"; id: string } | { name: "link"; offer: LinkOffer } | null;

export default function PlatformConsole() {
  const router = useRouter();
  const [tab, openTab] = useHashTab<PlatformTab>(TAB_IDS, "overview");
  const [data, setData] = useState<PlatformData | null>(null);
  /** Counts changes made here, so that the open list of people reloads. */
  const [version, setVersion] = useState(0);
  const [notice, setNotice] = useState<NoticeState>(null);
  const [open, setOpen] = useState<Open>(null);
  const [queries, setQueries] = useState({ teachers: EVERYONE, students: EVERYONE });
  const [finding, setFinding] = useState(false);
  const now = useNow(30_000);

  const signedOut = useCallback(() => router.replace("/platform/login"), [router]);
  const refresh = useCallback(async () => {
    try {
      setData(await request<PlatformData>("/api/platform/data"));
    } catch (error) {
      if (error instanceof RequestError && error.status === 401) signedOut();
      else setNotice({ kind: "error", text: messageOf(error) });
    }
  }, [signedOut]);
  useEffect(() => {
    const first = window.setTimeout(() => void refresh(), 0);
    const timer = window.setInterval(() => void refresh(), REFRESH_MS);
    return () => {
      window.clearTimeout(first);
      window.clearInterval(timer);
    };
  }, [refresh]);

  const change: Change = async (action, done) => {
    try {
      const result = await action();
      setVersion((current) => current + 1);
      await refresh();
      setNotice(done ? { kind: "success", text: done } : null);
      if (done) window.scrollTo({ top: 0 });
      return result;
    } catch (error) {
      if (error instanceof RequestError && error.status === 401) signedOut();
      throw error;
    }
  };
  const setTab = (next: PlatformTab) => {
    setNotice((current) => (current?.kind === "success" ? null : current));
    openTab(next);
  };
  const showPeople = (kind: "teachers" | "students", query: Partial<typeof EVERYONE> = {}) => {
    setQueries((current) => ({ ...current, [kind]: { ...EVERYONE, ...query } }));
    setOpen(null);
    setTab(kind);
  };
  const openFinder = useCallback(() => setFinding(true), []);
  const manage = (id: string) => setOpen({ name: "manage", id });
  const offerLink = (offer: LinkOffer) => setOpen({ name: "link", offer });

  const waiting = data?.requests.filter((item) => item.status === "new").length;
  const managed = open?.name === "manage" ? data?.organizations.find((item) => item.id === open.id) : undefined;
  const find = (search: string): FinderItem[] => data ? [
    // People are searched on the server, so what was typed carries over to their page.
    ...(search ? (["teachers", "students"] as const).map((kind) => ({
      key: `find-${kind}`, title: `Find ${kind} called “${search}”`, detail: "In every account", icon: kind === "teachers" ? GraduationCap : Users, words: search, onOpen: () => showPeople(kind, { search }),
    })) : []),
    ...TABS.map(({ id, icon, label }) => ({ key: id, title: label, detail: "Page", icon, onOpen: () => id === "teachers" || id === "students" ? showPeople(id) : setTab(id) })),
    { key: "create", title: "New account", detail: "For a school, centre or family", icon: Plus, words: "add create", onOpen: () => setOpen({ name: "create" }) },
    ...data.organizations.map((item) => ({ key: item.id, title: item.name, detail: `${KIND_LABEL[item.kind]} · ${item.owners.map((owner) => owner.name).join(", ")}`, words: `${item.code} ${item.owners.map((owner) => owner.email).join(" ")}`, onOpen: () => manage(item.id) })),
  ] : [];

  return (
    <Shell
      current={tab}
      dock={TAB_IDS}
      home="/platform"
      items={TABS.map((item) => item.id === "overview" ? { ...item, badge: waiting } : item)}
      onSearch={openFinder}
      onSelect={(id) => id === "teachers" || id === "students" ? showPeople(id) : setTab(id)}
      onSignOut={() => void request("/api/platform/logout", "POST").catch(() => undefined).then(signedOut)}
      place="MathsMock admin"
      searchLabel="Search accounts and people"
    >
      <Notice notice={notice} onDismiss={() => setNotice(null)} />
      {!data ? (
        notice?.kind === "error"
          ? <button className="btn btn-primary" onClick={() => { setNotice(null); void refresh(); }} type="button">Try again</button>
          : <p className="hint" role="status">Loading accounts…</p>
      ) : (
        <>
          {tab === "overview" && (
            <OverviewView
              data={data}
              now={now}
              onCreate={(from) => setOpen({ name: "create", from })}
              onDismiss={(item) => void change(() => request(`/api/platform/requests/${item.id}`, "PATCH", { status: "dismissed" }), `Dismissed the request from ${item.organization}.`).catch((error) => setNotice({ kind: "error", text: messageOf(error) }))}
              onManage={manage}
              onTab={(next) => next === "teachers" || next === "students" ? showPeople(next) : setTab(next)}
            />
          )}
          {tab === "accounts" && <AccountsView data={data} now={now} onCreate={() => setOpen({ name: "create" })} onManage={manage} />}
          {tab === "teachers" && <TeachersView accounts={data.organizations} onChange={change} onLink={offerLink} onQuery={(teachers) => setQueries({ ...queries, teachers })} onSignedOut={signedOut} query={queries.teachers} version={version} />}
          {tab === "students" && <StudentsView accounts={data.organizations} onChange={change} onQuery={(students) => setQueries({ ...queries, students })} onSignedOut={signedOut} query={queries.students} version={version} />}
        </>
      )}
      {finding && <Finder items={find} label="Search accounts and people" onClose={() => setFinding(false)} />}
      {open?.name === "create" && <CreateAccount from={open.from} onChange={change} onClose={() => setOpen(null)} onLink={offerLink} />}
      {open?.name === "link" && (
        <Dialog description="It works once and lasts 7 days. MathsMock doesn’t send email, so pass it on yourself." onClose={() => setOpen(null)} title={`Sign-in link for ${open.offer.person}`}>
          <ShareLink label="Sign-in link" message={open.offer.fresh ? `Your MathsMock account for ${open.offer.organization} is ready. Set your password here:` : "Set a new MathsMock password here:"} url={joinUrl(open.offer.token)} />
        </Dialog>
      )}
      {managed && data && (
        <ManageAccount
          account={managed}
          earlier={data.earlier.attempts || data.earlier.questions ? data.earlier : null}
          key={managed.id}
          onChange={change}
          onClose={() => setOpen(null)}
          onLink={offerLink}
          onPeople={(kind) => showPeople(kind, { org: managed.id })}
        />
      )}
    </Shell>
  );
}
