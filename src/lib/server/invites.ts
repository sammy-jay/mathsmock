import { createInvite } from "@/lib/server/accounts";
import type { Collections } from "@/lib/server/collections";
import { appUrl, mailReady } from "@/lib/server/config";
import { sendMail, sendMails } from "@/lib/server/mail";
import type { Credential, Organization, SignInLink, Staff } from "@/lib/types";

type Person = Pick<Staff, "id" | "orgId" | "name" | "email" | "status">;

/** Makes a sign-in link and emails it. The link comes back too, so that it can still be passed on by hand. */
export async function sendInvite(c: Collections, person: Person, organization: string): Promise<SignInLink> {
  const token = await createInvite(c, person);
  if (!mailReady()) return { token, emailed: false };
  const isNew = person.status !== "active";
  const emailed = await sendMail({
    to: person.email,
    subject: isNew ? `Your MathsMock account for ${organization}` : "Set a new MathsMock password",
    lines: [
      `Hello ${person.name},`,
      isNew ? `You have been added to ${organization} on MathsMock. Choose a password to open your account.` : `Here is a new sign-in link for your account at ${organization}. Use it to set a new password.`,
      "The link works once and lasts 7 days.",
    ],
    action: { label: isNew ? "Set your password" : "Set a new password", url: `${appUrl()}/join#${token}` },
  });
  return { token, emailed };
}

/** Sends sign-in details to the parents and guardians who have an email address on record. Returns how many were sent. */
export function sendLogins(credentials: Credential[], org: Pick<Organization, "name">): Promise<number> {
  return sendMails(credentials.flatMap(({ guardianEmail, loginId, name, pin }) => guardianEmail ? [{
    to: guardianEmail,
    subject: `MathsMock sign-in details for ${name}`,
    lines: [
      `These are the details ${name} needs to sign in to MathsMock for ${org.name}. Any earlier PIN no longer works.`,
      "Keep the PIN private. If you weren’t expecting this email, please delete it and tell the school.",
    ],
    details: [["Student ID", loginId], ["PIN", pin]],
    action: { label: "Open the sign-in page", url: `${appUrl()}/student` },
  }] : []));
}
