import { useEffect, useState, type ReactNode } from "react";

import { Skeleton } from "@/components/ui";
import { messageOf, request, RequestError } from "@/lib/request";
import { type PeopleKind } from "@/components/platform/shared";
import type { OrganizationSummary, PeoplePage } from "@/lib/types";

const TYPING_MS = 250;

export type PeopleQuery = { search: string; org: string; status: string; page: number };
export const EVERYONE: PeopleQuery = { search: "", org: "", status: "", page: 0 };

type Loaded<T> = { url: string; found?: T; error?: string };

/** Fetches again whenever something changes. What came before stays on screen until the next arrives. */
export function useFetched<T>(url: string, version: number, onSignedOut: () => void, delay = 0) {
  const [loaded, setLoaded] = useState<Loaded<T> | null>(null);
  useEffect(() => {
    let stale = false;
    const timer = window.setTimeout(async () => {
      try {
        const found = await request<T>(url);
        if (!stale) setLoaded({ url, found });
      } catch (error) {
        if (stale) return;
        if (error instanceof RequestError && error.status === 401) onSignedOut();
        else setLoaded({ url, error: messageOf(error) });
      }
    }, delay);
    return () => { stale = true; window.clearTimeout(timer); };
  }, [delay, onSignedOut, url, version]);
  return { found: loaded?.found, error: loaded?.error, loading: loaded?.url !== url };
}

/** One page of matching people. */
export function usePeople<T>(kind: PeopleKind, query: PeopleQuery, version: number, onSignedOut: () => void) {
  const url = `/api/platform/${kind}?${new URLSearchParams({ q: query.search.trim(), org: query.org, status: query.status, page: String(query.page) })}`;
  const { error, found, loading } = useFetched<PeoplePage<T>>(url, version, onSignedOut, TYPING_MS);
  return { page: found, error, loading };
}

export function PeopleToolbar({ accounts, onQuery, query, searchLabel, statuses }: {
  accounts: OrganizationSummary[];
  onQuery: (query: PeopleQuery) => void;
  query: PeopleQuery;
  searchLabel: string;
  statuses: { value: string; label: string }[];
}) {
  const change = (part: Partial<PeopleQuery>) => onQuery({ ...query, page: 0, ...part });
  const sorted = [...accounts].sort((first, second) => first.name.localeCompare(second.name));
  return (
    <div className="toolbar">
      <input aria-label={searchLabel} className="input" maxLength={80} onChange={(event) => change({ search: event.target.value })} placeholder={searchLabel} type="search" value={query.search} />
      <select aria-label="Account" className="input input-fit" onChange={(event) => change({ org: event.target.value })} value={query.org}>
        <option value="">Every account</option>
        {sorted.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
      </select>
      <select aria-label="Status" className="input input-fit" onChange={(event) => change({ status: event.target.value })} value={query.status}>
        {statuses.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}
      </select>
    </div>
  );
}

/** The table, or the right words for when there is nothing to put in it. */
export function PeopleTable<T>({ children, empty, headings, onPage, page: { error, loading, page }, query }: {
  children: (person: T) => ReactNode;
  empty: ReactNode;
  headings: string[];
  onPage: (page: number) => void;
  page: ReturnType<typeof usePeople<T>>;
  query: PeopleQuery;
}) {
  if (error) return <p className="panel-pad form-error" role="alert">{error}</p>;
  if (!page) return <Skeleton label="Loading…" rows={6} />;
  if (!page.people.length) return empty;
  const first = query.page * page.pageSize;
  return (
    <>
      <div aria-busy={loading} className="table-wrap">
        <table className="table">
          <thead><tr>{headings.map((heading) => <th key={heading}>{heading}</th>)}<th><span className="sr-only">Actions</span></th></tr></thead>
          <tbody>{page.people.map(children)}</tbody>
        </table>
      </div>
      <div className="pager">
        <span className="num" role="status">{first + 1}–{first + page.people.length} of {page.total.toLocaleString()}</span>
        {page.total > page.pageSize && (
          <span className="button-row">
            <button className="btn btn-small btn-outline" disabled={loading || !query.page} onClick={() => onPage(query.page - 1)} type="button">Previous</button>
            <button className="btn btn-small btn-outline" disabled={loading || first + page.people.length >= page.total} onClick={() => onPage(query.page + 1)} type="button">Next</button>
          </span>
        )}
      </div>
    </>
  );
}
