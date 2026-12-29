import type { OrganizationKind } from "@/lib/types";

export const KIND_LABEL: Record<OrganizationKind, string> = {
  school: "School",
  centre: "Tutorial centre",
  family: "Family",
};
export const KINDS = Object.keys(KIND_LABEL) as OrganizationKind[];

/** What a member of staff is called, since a family has parents rather than teachers. */
export const teamLabel = (kind: OrganizationKind) =>
  kind === "family" ? { one: "parent or tutor", many: "Parents and tutors" } : { one: "teacher", many: "Teachers" };
