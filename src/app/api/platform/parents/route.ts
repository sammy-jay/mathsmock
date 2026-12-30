import { route } from "@/lib/server/http";
import { findParents } from "@/lib/server/parents";
import { readQuery } from "@/lib/server/people";
import { requirePlatformOwner } from "@/lib/server/session";
import type { PeoplePage, PlatformParent } from "@/lib/types";

export const GET = route(async (request) => {
  const c = await requirePlatformOwner();
  const query = readQuery(request);
  return Response.json({ ...(await findParents(c, query)), pageSize: query.pageSize } satisfies PeoplePage<PlatformParent>);
});
