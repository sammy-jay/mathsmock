import { useState } from "react";

import ContactLinks from "@/components/platform/ContactLinks";
import { formatDay } from "@/components/platform/shared";
import { Empty, ShowMore, useParts } from "@/components/ui";
import { plural } from "@/lib/exam";
import { KIND_LABEL } from "@/lib/labels";
import type { AccessRequest, PlatformData } from "@/lib/types";

const FILTERS: { id: AccessRequest["status"]; label: string; empty: string }[] = [
  { id: "new", label: "Waiting", empty: "Nobody is waiting for an account. When someone fills in the form on your website, they appear here." },
  { id: "approved", label: "Set up", empty: "Requests move here once you’ve made their account." },
  { id: "dismissed", label: "Dismissed", empty: "Requests you dismiss are kept here, in case you change your mind." },
];

export default function RequestsView({ data, onCreate, onOpen, onStatus }: {
  data: PlatformData;
  onCreate: (from: AccessRequest) => void;
  onOpen: (accountId: string) => void;
  onStatus: (item: AccessRequest, status: "new" | "dismissed") => void;
}) {
  const [filter, setFilter] = useState(FILTERS[0]);
  const [limit, more] = useParts(filter.id);
  const shown = data.requests.filter((item) => item.status === filter.id);
  return (
    <>
      <header className="page-head"><div><h1>Requests</h1><p>People who have asked for an account through your website.</p></div></header>
      <section className="panel panel-flush">
        <div className="segments-bar">
          <div aria-label="Which requests to list" className="segments" role="group">
            {FILTERS.map((item) => <button aria-pressed={filter.id === item.id} key={item.id} onClick={() => setFilter(item)} type="button">{item.label} <span className="num">{data.requests.filter(({ status }) => status === item.id).length}</span></button>)}
          </div>
        </div>
        {shown.length ? (
          <ul className="rows">
            {shown.slice(0, limit).map((item) => {
              const account = data.organizations.find(({ owners }) => owners.some((owner) => owner.email === item.email));
              return (
                <li className="request" key={item.id}>
                  <div className="request-main">
                    <h2>{item.organization}</h2>
                    <p>{KIND_LABEL[item.kind]}, about {plural(item.students, "student")} · asked {formatDay(item.createdAt)}</p>
                    <p>{item.name} · {item.email}{item.phone && ` · ${item.phone}`}</p>
                    {item.note && <blockquote>{item.note}</blockquote>}
                  </div>
                  <div className="request-actions">
                    <ContactLinks email={item.email} name={item.name} phone={item.phone} />
                    <span className="button-row">
                      {item.status === "new" && <button className="btn btn-small btn-outline" onClick={() => onStatus(item, "dismissed")} type="button">Dismiss</button>}
                      {item.status === "new" && <button className="btn btn-small btn-primary" onClick={() => onCreate(item)} type="button">Set up account</button>}
                      {item.status === "dismissed" && <button className="btn btn-small btn-outline" onClick={() => onStatus(item, "new")} type="button">Move back to waiting</button>}
                      {item.status === "approved" && account && <button className="btn btn-small btn-outline" onClick={() => onOpen(account.id)} type="button">Open account</button>}
                    </span>
                  </div>
                </li>
              );
            })}
          </ul>
        ) : <Empty title={filter.id === "new" ? "All answered" : "Nothing here"}>{filter.empty}</Empty>}
        <ShowMore limit={limit} onMore={more} total={shown.length} />
      </section>
    </>
  );
}
