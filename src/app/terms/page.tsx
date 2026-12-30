import "../policy.css";

import type { Metadata } from "next";
import Link from "next/link";

import Policy, { Contact, type PolicySection } from "@/components/Policy";
import { GRACE_DAYS } from "@/lib/billing";

export const metadata: Metadata = {
  title: "Terms of use | MathsMock",
  description: "The agreement between MathsMock and the schools, tutorial centres and families that use it.",
};

const SECTIONS: PolicySection[] = [
  {
    id: "agreement", title: "This agreement",
    body: <p>These terms are between MathsMock and the school, tutorial centre or person that holds the account. You agree to them when you set your password. If you’re agreeing for a school or a business, you’re saying that you’re allowed to. You must be 18 or older to be an owner or a teacher.</p>,
  },
  {
    id: "accounts", title: "Accounts",
    body: (
      <ul>
        <li>Keep passwords and PINs private. Give each teacher their own sign-in, and remove people who leave.</li>
        <li>You’re responsible for what the teachers and students in your account do with it.</li>
        <li>Tell us quickly if you think someone else has got in.</li>
      </ul>
    ),
  },
  {
    id: "students", title: "Your students’ information",
    body: (
      <>
        <p>The records in your account are yours. You decide what goes in, and we use it only to run the service for you, as the <Link className="link" href="/privacy">privacy policy</Link> describes.</p>
        <p>Before you add a student, you must have the right to. For anyone under 18, that usually means the consent of a parent or guardian. Tell them that you use MathsMock, and answer them when they ask to see, correct or delete what you keep.</p>
        <p>We will keep that information secure and confidential, use other companies only where the service needs them, help you answer such requests, tell you without delay if it is ever exposed, and delete it when you close your account and ask us to.</p>
      </>
    ),
  },
  {
    id: "content", title: "Questions and pictures",
    body: (
      <ul>
        <li>What you write or import stays yours, and no other account can see it. You let us store and show it so that the service works.</li>
        <li>Only add material you have the right to use. Past papers and textbooks usually belong to someone.</li>
        <li>The built-in questions are ours. Use them with your own students, but don’t copy them out to sell or publish.</li>
      </ul>
    ),
  },
  {
    id: "rules", title: "Fair use",
    body: (
      <ul>
        <li>Don’t try to get into accounts or records that aren’t yours, or to overload or break the service.</li>
        <li>Don’t use it to harass anyone, or put anything unlawful in it.</li>
        <li>Don’t resell it, or share one account between separate schools or centres, unless we’ve agreed to it.</li>
      </ul>
    ),
  },
  {
    id: "exams", title: "What an exam here means",
    body: (
      <>
        <p>MathsMock is for practice and for your own tests. It isn’t connected to any examination board, and a score here doesn’t predict or replace an official result.</p>
        <p>The app records when a student leaves the exam. It can’t see the room, a second device or another person helping, so treat a warning as something to ask about and not as proof of cheating. The built-in questions are checked, but mistakes happen. Tell us about any you find.</p>
      </>
    ),
  },
  {
    id: "payment", title: "Paying",
    body: (
      <ul>
        <li>The price depends on the plan and the number of student places, and is shown before you pay. You pay ahead for a set time. Nothing renews or charges you by itself.</li>
        <li>When your time ends, everything keeps working for {GRACE_DAYS} more days. After that you can’t publish new exams, add students or use practice until you renew. You can still sign in, see your results and export them.</li>
        <li>We can change our prices, but not for time you’ve already paid for.</li>
        <li>If you think a payment is wrong, or you want to ask for a refund, contact us.</li>
      </ul>
    ),
  },
  {
    id: "service", title: "If something goes wrong",
    body: (
      <>
        <p>We work to keep MathsMock running and your records safe, but we can’t promise that it will never stop or lose anything. Don’t make it the only place you keep results that matter: export them.</p>
        <p>As far as the law allows, we aren’t responsible for losses we couldn’t have expected, and what we owe you for any claim is limited to what you paid us in the 12 months before it. Nothing here takes away rights that the law says can’t be taken away.</p>
      </>
    ),
  },
  {
    id: "ending", title: "Ending it",
    body: (
      <>
        <p>You can stop at any time. Export what you need, then ask us to close the account and delete its records.</p>
        <p>We can pause or close an account that breaks these terms or puts others at risk. Unless it’s urgent, we’ll tell you first and give you time to put it right and to export your records.</p>
      </>
    ),
  },
  { id: "law", title: "Law and changes", body: <p>The law of Nigeria applies to these terms. If we change them, the date at the top changes, and we’ll tell account owners before a change that matters starts.</p> },
  { id: "contact", title: "Contact us", body: <Contact /> },
];

export default function TermsPage() {
  return <Policy intro={<p>These are the rules for using MathsMock, written to be read. They’re for owners and teachers. Students use it under the rules of the school, centre or parent that enrolled them.</p>} sections={SECTIONS} title="Terms of use" updated="30 December 2026" />;
}
