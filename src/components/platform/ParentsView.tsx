import { Plus } from "lucide-react";
import { AnimatePresence } from "motion/react";
import { useState } from "react";

import ContactLinks from "@/components/platform/ContactLinks";
import { EVERYONE, PeopleTable, PeopleToolbar, usePeople, type PeopleQuery } from "@/components/platform/people";
import { formatDay, type Change, type LinkOffer } from "@/components/platform/shared";
import { Dialog, Empty, Person } from "@/components/ui";
import { plural } from "@/lib/exam";
import { messageOf, request } from "@/lib/request";
import type { OrganizationSummary, PlatformParent, SignInLink } from "@/lib/types";

const STATUSES = [
  { value: "", label: "Every parent" },
  { value: "family", label: "With a family account" },
  { value: "school", label: "On a student’s record" },
  { value: "invited", label: "Hasn’t signed in yet" },
];
const NAMES_SHOWN = 3;

export default function ParentsView({ accounts, onChange, onCreate, onLink, onOpenAccount, onQuery, onSignedOut, onStudent, query, version }: {
  accounts: OrganizationSummary[];
  onChange: Change;
  /** Starts a new family account, for this email if there is one. */
  onCreate: (email?: string) => void;
  onLink: (offer: LinkOffer) => void;
  onOpenAccount: (id: string) => void;
  onQuery: (query: PeopleQuery) => void;
  onSignedOut: () => void;
  onStudent: (loginId: string) => void;
  query: PeopleQuery;
  version: number;
}) {
  const [open, setOpen] = useState<PlatformParent | null>(null);
  const page = usePeople<PlatformParent>("parents", query, version, onSignedOut);
  return (
    <>
      <header className="page-head">
        <div><h1>Parents</h1><p>Parents who run a family account, and those whose email is on a student’s record at a school or tutorial centre.</p></div>
        <button className="btn btn-primary" onClick={() => onCreate()} type="button"><Plus aria-hidden="true" size={20} /> Add a parent</button>
      </header>
      <section className="panel panel-flush">
        <PeopleToolbar accounts={accounts} onQuery={onQuery} query={query} searchLabel="Search by parent, email or child" statuses={STATUSES} />
        <PeopleTable<PlatformParent>
          empty={query.search || query.org || query.status
            ? <Empty action={<button className="btn btn-outline" onClick={() => onQuery(EVERYONE)} type="button">Show everyone</button>} title="No parents here">Nobody matches this search and these filters.</Empty>
            : <Empty action={<button className="btn btn-primary" onClick={() => onCreate()} type="button">Add a parent</button>} title="No parents yet">They appear when you make a family account, or when a school puts a parent’s email on a student’s record.</Empty>}
          headings={["Parent", "Children", "Where", "Last signed in"]}
          onPage={(next) => onQuery({ ...query, page: next })}
          page={page}
          query={query}
        >
          {(parent) => (
            <tr key={parent.email}>
              <td><Person detail={parent.name ? parent.email : undefined} name={parent.name ?? parent.email} /></td>
              <td data-label="Children">{parent.children.length ? childNames(parent) : <span className="hint">None added yet</span>}</td>
              <td data-label="At">{placesOf(parent).join(", ")}</td>
              <td className="cell-notes" data-label="Last signed in">{!parent.account
                ? <span className="hint">No account</span>
                : parent.account.status === "invited" ? <span className="tag tag-building">Not yet</span> : parent.account.lastSeenAt ? formatDay(parent.account.lastSeenAt) : "Active"}</td>
              <td><button aria-label={`Open ${parent.name ?? parent.email}`} className="btn btn-small btn-outline" onClick={() => setOpen(parent)} type="button">Open</button></td>
            </tr>
          )}
        </PeopleTable>
      </section>
      <AnimatePresence>
        {open && (
          <ParentCard
            key={open.email}
            onChange={onChange}
            onClose={() => setOpen(null)}
            onCreate={() => { setOpen(null); onCreate(open.email); }}
            onLink={(offer) => { setOpen(null); onLink(offer); }}
            onOpenAccount={onOpenAccount}
            onStudent={onStudent}
            parent={open}
            phone={accounts.find((item) => item.id === open.account?.orgId)?.phone}
          />
        )}
      </AnimatePresence>
    </>
  );
}

const placesOf = (parent: PlatformParent) => [...new Set([...(parent.account ? [parent.account.organization] : []), ...parent.children.map((child) => child.organization)])];
function childNames({ children }: PlatformParent): string {
  const names = children.slice(0, NAMES_SHOWN).map((child) => child.name).join(", ");
  return children.length > NAMES_SHOWN ? `${names} and ${children.length - NAMES_SHOWN} more` : names;
}

function ParentCard({ onChange, onClose, onCreate, onLink, onOpenAccount, onStudent, parent, phone }: {
  onChange: Change;
  onClose: () => void;
  onCreate: () => void;
  onLink: (offer: LinkOffer) => void;
  onOpenAccount: (id: string) => void;
  onStudent: (loginId: string) => void;
  parent: PlatformParent;
  phone?: string;
}) {
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const { account, children, email } = parent;
  const name = parent.name ?? email;
  const getLink = async () => {
    if (!account) return;
    setBusy(true);
    setError("");
    try {
      const link = await onChange(() => request<SignInLink>(`/api/platform/teachers/${account.staffId}/link`, "POST"));
      onLink({ ...link, person: name, email, organization: account.organization, fresh: account.status === "invited" });
    } catch (reason) {
      setError(messageOf(reason));
      setBusy(false);
    }
  };
  return (
    <Dialog description={parent.name ? email : "Known from a student’s record. No account of their own."} onClose={onClose} title={name} wide>
      <div className="form">
        <ContactLinks email={email} name={name} phone={phone} />
        {error && <p className="form-error" role="alert">{error}</p>}
        <section>
          <h3>{children.length ? plural(children.length, "child", "children") : "No children added yet"}</h3>
          <ul className="rows rows-inset">
            {children.map((child) => (
              <li className="row row-wrap" key={child.id}>
                <span className="row-main"><Person detail={<><span className="num">{child.loginId}</span> · {child.organization}</>} name={child.name} /></span>
                <button aria-label={`Find ${child.name}`} className="btn btn-small btn-outline" onClick={() => onStudent(child.loginId)} type="button">Find student</button>
              </li>
            ))}
          </ul>
        </section>
        {account ? (
          <section className="form-section">
            <h3>{account.organization}</h3>
            <p>{account.status === "invited" ? "They haven’t signed in yet. Send a fresh link if the first one was lost or has expired." : `Last signed in ${account.lastSeenAt ? formatDay(account.lastSeenAt) : "a while ago"}. A new link is for a forgotten password.`}</p>
            <div className="button-row">
              <button className="btn btn-primary" onClick={() => onOpenAccount(account.orgId)} type="button">Open family account</button>
              <button className="btn btn-outline" disabled={busy} onClick={() => void getLink()} type="button">Get a new sign-in link</button>
            </div>
          </section>
        ) : (
          <section className="form-section">
            <h3>Give them a family account</h3>
            <p>With their own account, a parent can set practice at home and follow every score. It’s separate from the school’s, so nothing is shared between the two.</p>
            <button className="btn btn-outline" onClick={onCreate} type="button">Set up a family account</button>
          </section>
        )}
      </div>
    </Dialog>
  );
}
