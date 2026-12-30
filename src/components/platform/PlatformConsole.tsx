"use client";

import { Building2, CreditCard, GraduationCap, HeartHandshake, Inbox, LayoutDashboard, Plus, Settings, Users } from "lucide-react";
import { AnimatePresence } from "motion/react";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";

import Finder, { type FinderItem } from "@/components/Finder";
import { Page } from "@/components/motion";
import AccountPage from "@/components/platform/AccountPage";
import AccountsView, { CreateAccount, type Prefill } from "@/components/platform/AccountsView";
import BillingView from "@/components/platform/BillingView";
import OverviewView from "@/components/platform/OverviewView";
import ParentsView from "@/components/platform/ParentsView";
import { EVERYONE } from "@/components/platform/people";
import RequestsView from "@/components/platform/RequestsView";
import { KIND_PLURAL, type Change, type KindFilter, type LinkOffer, type PeopleKind, type PlatformTab } from "@/components/platform/shared";
import SettingsView from "@/components/platform/SettingsView";
import StudentsView from "@/components/platform/StudentsView";
import TeachersView from "@/components/platform/TeachersView";
import ShareLink, { joinUrl, linkNote } from "@/components/ShareLink";
import Shell, { type ShellItem } from "@/components/Shell";
import { Dialog, Skeleton, Toast, type NoticeState } from "@/components/ui";
import { useHashTab } from "@/lib/hooks/use-hash-tab";
import { useNow } from "@/lib/hooks/use-now";
import { KIND_LABEL, KINDS } from "@/lib/labels";
import { messageOf, request, RequestError } from "@/lib/request";
import type { AccessRequest, PlatformData } from "@/lib/types";

const TABS: ShellItem<PlatformTab>[] = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "requests", label: "Requests", icon: Inbox },
  { id: "accounts", label: "Accounts", icon: Building2 },
  { id: "teachers", label: "Teachers", icon: GraduationCap, group: "People" },
  { id: "parents", label: "Parents", icon: HeartHandshake },
  { id: "students", label: "Students", icon: Users },
  { id: "billing", label: "Billing", icon: CreditCard, group: "Business" },
  { id: "settings", label: "Settings", icon: Settings },
];
const DOCK: PlatformTab[] = ["overview", "accounts", "teachers", "parents"];
const PEOPLE: PeopleKind[] = ["teachers", "parents", "students"];
const PEOPLE_ICON = { teachers: GraduationCap, parents: HeartHandshake, students: Users };
const isPeople = (id: PlatformTab): id is PeopleKind => PEOPLE.some((kind) => kind === id);
const TAB_IDS = TABS.map((tab) => tab.id);
const REFRESH_MS = 60_000;

type Open = { name: "create"; from?: Prefill } | { name: "link"; offer: LinkOffer } | null;

export default function PlatformConsole() {
  const router = useRouter();
  const [tab, openTab, accountId] = useHashTab<PlatformTab>(TAB_IDS, "overview");
  const [data, setData] = useState<PlatformData | null>(null);
  /** Counts changes made here, so that the open list of people reloads. */
  const [version, setVersion] = useState(0);
  const [notice, setNotice] = useState<NoticeState>(null);
  const [open, setOpen] = useState<Open>(null);
  const [queries, setQueries] = useState({ teachers: EVERYONE, parents: EVERYONE, students: EVERYONE });
  const [kind, setKind] = useState<KindFilter>("any");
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
      return result;
    } catch (error) {
      if (error instanceof RequestError && error.status === 401) signedOut();
      throw error;
    }
  };
  const setTab = (next: PlatformTab, item?: string) => {
    setNotice((current) => (current?.kind === "success" ? null : current));
    openTab(next, item);
  };
  const showAccounts = (next: KindFilter) => {
    setKind(next);
    setTab("accounts");
  };
  const showPeople = (kind: PeopleKind, query: Partial<typeof EVERYONE> = {}) => {
    setQueries((current) => ({ ...current, [kind]: { ...EVERYONE, ...query } }));
    setOpen(null);
    setTab(kind);
  };
  const openFinder = useCallback(() => setFinding(true), []);
  const openPage = (id: PlatformTab) => isPeople(id) ? showPeople(id) : id === "accounts" ? showAccounts("any") : setTab(id);
  const openAccount = (id: string) => setTab("accounts", id);
  const setRequest = (item: AccessRequest, status: "new" | "dismissed") => void change(
    () => request(`/api/platform/requests/${item.id}`, "PATCH", { status }),
    status === "new" ? `${item.organization} is waiting again.` : `Dismissed the request from ${item.organization}.`,
  ).catch((error) => setNotice({ kind: "error", text: messageOf(error) }));
  const offerLink = (offer: LinkOffer) => setOpen({ name: "link", offer });

  const waiting = data?.requests.filter((item) => item.status === "new").length;
  const find = (search: string): FinderItem[] => data ? [
    // People are searched on the server, so what was typed carries over to their page.
    ...(search ? PEOPLE.map((kind) => ({
      key: `find-${kind}`, title: `Find ${kind} called “${search}”`, detail: "In every account", icon: PEOPLE_ICON[kind], words: search, onOpen: () => showPeople(kind, { search }),
    })) : []),
    ...TABS.map(({ id, icon, label }) => ({ key: id, title: label, detail: "Page", icon, onOpen: () => openPage(id) })),
    ...KINDS.map((item) => ({ key: `kind-${item}`, title: KIND_PLURAL[item], detail: "Accounts", icon: Building2, words: "tutorials", onOpen: () => showAccounts(item) })),
    { key: "create", title: "New account", detail: "For a school, centre or family", icon: Plus, words: "add create", onOpen: () => setOpen({ name: "create" }) },
    ...data.organizations.map((item) => ({ key: item.id, title: item.name, detail: `${KIND_LABEL[item.kind]} · ${item.owners.map((owner) => owner.name).join(", ")}`, words: `${item.code} ${item.phone ?? ""} ${item.owners.map((owner) => owner.email).join(" ")}`, onOpen: () => openAccount(item.id) })),
  ] : [];

  return (
    <Shell
      current={tab}
      dock={DOCK}
      home="/platform"
      items={TABS.map((item) => item.id === "requests" ? { ...item, badge: waiting } : item)}
      onSearch={openFinder}
      onSelect={openPage}
      onSignOut={() => void request("/api/platform/logout", "POST").catch(() => undefined).then(signedOut)}
      place="MathsMock admin"
      searchLabel="Search accounts and people"
    >
      <Toast notice={notice} onDismiss={() => setNotice(null)} />
      {!data ? (
        notice?.kind === "error"
          ? <button className="btn btn-primary" onClick={() => { setNotice(null); void refresh(); }} type="button">Try again</button>
          : <Skeleton label="Loading accounts…" />
      ) : (
        <Page key={`${tab}/${accountId}`}>
          {tab === "overview" && (
            <OverviewView
              data={data}
              now={now}
              onAccounts={showAccounts}
              onCreate={(from) => setOpen({ name: "create", from })}
              onOpen={openAccount}
              onTab={openPage}
            />
          )}
          {tab === "requests" && <RequestsView data={data} onCreate={(from) => setOpen({ name: "create", from })} onOpen={openAccount} onStatus={setRequest} />}
          {tab === "accounts" && !accountId && <AccountsView data={data} kind={kind} now={now} onCreate={() => setOpen({ name: "create", from: kind === "any" ? undefined : { kind } })} onKind={setKind} onOpen={openAccount} />}
          {tab === "accounts" && accountId && (
            <AccountPage
              data={data}
              id={accountId}
              now={now}
              onAccounts={() => setTab("accounts")}
              onChange={change}
              onLink={offerLink}
              onPeople={(people, org) => showPeople(people, { org })}
              onSignedOut={signedOut}
              version={version}
            />
          )}
          {tab === "teachers" && <TeachersView accounts={data.organizations} onChange={change} onLink={offerLink} onQuery={(teachers) => setQueries({ ...queries, teachers })} onSignedOut={signedOut} query={queries.teachers} version={version} />}
          {tab === "parents" && (
            <ParentsView
              accounts={data.organizations}
              onChange={change}
              onCreate={(email) => setOpen({ name: "create", from: { kind: "family", students: 3, email } })}
              onLink={offerLink}
              onOpenAccount={openAccount}
              onQuery={(parents) => setQueries({ ...queries, parents })}
              onSignedOut={signedOut}
              onStudent={(search) => showPeople("students", { search })}
              query={queries.parents}
              version={version}
            />
          )}
          {tab === "students" && <StudentsView accounts={data.organizations} email={data.email} onChange={change} onQuery={(students) => setQueries({ ...queries, students })} onSignedOut={signedOut} query={queries.students} version={version} />}
          {tab === "billing" && <BillingView data={data} now={now} onChange={change} />}
          {tab === "settings" && <SettingsView onChange={change} />}
        </Page>
      )}
      <AnimatePresence>{finding && <Finder items={find} label="Search accounts and people" onClose={() => setFinding(false)} />}</AnimatePresence>
      <AnimatePresence>{open?.name === "create" && <CreateAccount from={open.from} onChange={change} onClose={() => setOpen(null)} onLink={offerLink} />}</AnimatePresence>
      <AnimatePresence>
        {open?.name === "link" && (
          <Dialog description={linkNote(open.offer.email, open.offer.emailed)} onClose={() => setOpen(null)} title={`Sign-in link for ${open.offer.person}`}>
            <ShareLink label="Sign-in link" message={open.offer.fresh ? `Your MathsMock account for ${open.offer.organization} is ready. Set your password here:` : "Set a new MathsMock password here:"} url={joinUrl(open.offer.token)} />
          </Dialog>
        )}
      </AnimatePresence>
    </Shell>
  );
}
