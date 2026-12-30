import "../policy.css";

import type { Metadata } from "next";

import Policy, { BackupDays, Contact, type PolicySection } from "@/components/Policy";

export const metadata: Metadata = {
  title: "Privacy policy | MathsMock",
  description: "What MathsMock keeps about students, parents and teachers, why, for how long, and how to have it corrected or deleted.",
};

const SECTIONS: PolicySection[] = [
  {
    id: "who", title: "Who is responsible",
    body: (
      <>
        <p>A school, tutorial centre or family opens a MathsMock account and decides who is enrolled and what they sit. In the words of the Nigeria Data Protection Act 2023, they are the <strong>data controller</strong> for their students and teachers. MathsMock is their <strong>data processor</strong>: we keep and use that information only to run the account for them.</p>
        <p>For people who ask for an account, and for the owners we bill, MathsMock is the controller.</p>
      </>
    ),
  },
  {
    id: "what", title: "What we keep",
    body: (
      <>
        <h3>Students</h3>
        <ul>
          <li>Name, student ID, classes, and when they last signed in.</li>
          <li>Their PIN, scrambled so that nobody can read it back, including us.</li>
          <li>Answers, scores, teachers’ comments, and how long each exam took.</li>
          <li>Each time they left full screen or switched away during an exam.</li>
          <li>Messages between them and their teachers.</li>
          <li>A parent or guardian’s email address, if the school adds one.</li>
        </ul>
        <h3>Teachers and owners</h3>
        <ul>
          <li>Name, email address, classes, when they last signed in, and when they agreed to the terms.</li>
          <li>Their password, scrambled in the same way as a PIN.</li>
          <li>The questions, pictures and exams they make.</li>
          <li>An owner’s phone number, if they gave us one, and our own notes from helping them with their account.</li>
        </ul>
        <h3>People who ask for an account</h3>
        <p>What you write in the request form: your name, email address, phone number, organisation and message.</p>
        <h3>Payments</h3>
        <p>Invoices, amounts, dates and payment references. Card details are typed on Paystack’s own page and never reach us.</p>
        <h3>Running the service</h3>
        <p>Your internet address, for a short time, to stop people guessing passwords. When something breaks, we keep a description of the fault, with email addresses taken out.</p>
      </>
    ),
  },
  {
    id: "not", title: "What we don’t do",
    body: (
      <ul>
        <li>We don’t use the camera, the microphone or the location, and we don’t record the screen.</li>
        <li>We don’t show adverts, use advertising trackers, or sell information about anyone.</li>
        <li>No computer decides a student’s future here. Multiple choice is marked against the answer key, and a teacher can always review a result.</li>
      </ul>
    ),
  },
  {
    id: "why", title: "Why we use it",
    body: (
      <ul>
        <li>To let the right people sign in, sit exams, mark them and see results. This is needed to provide what the account holder signed up for.</li>
        <li>To send sign-in links, login details, password resets and receipts.</li>
        <li>To keep the service safe and fix faults, which is in everyone’s interest.</li>
        <li>To keep the billing records that the law asks for.</li>
      </ul>
    ),
  },
  {
    id: "children", title: "Children",
    body: (
      <>
        <p>Most students here are under 18. They can’t open an account themselves: a school, centre or parent enrols them. Whoever enrols a child must have the consent of a parent or guardian, or another reason the law accepts, before adding them.</p>
        <p>We ask for as little as we can. An exam needs a name and nothing more, so please don’t add a child’s address, photograph, date of birth or health details.</p>
      </>
    ),
  },
  {
    id: "who-sees", title: "Who can see it",
    body: (
      <>
        <ul>
          <li><strong>Students</strong> see their own work.</li>
          <li><strong>Teachers</strong> see the students in their own classes.</li>
          <li><strong>Owners</strong> see everything in their own account.</li>
          <li><strong>MathsMock’s administrators</strong> can see who is enrolled, so that they can help someone who is locked out. The admin pages don’t show questions, answers or scores.</li>
        </ul>
        <p>Other schools, centres and families can’t see anything of yours.</p>
        <p>These kinds of company handle information for us: the ones that host the app, its database and its backups; Resend, if email is switched on, which delivers our messages; and Paystack, if an owner pays online. Some of them may keep information outside Nigeria. We may also have to give information to a court or an authority when the law says so.</p>
      </>
    ),
  },
  {
    id: "how-long", title: "How long we keep it",
    body: (
      <ul>
        <li>Student and teacher records stay for as long as the account is open, unless the account holder asks for them to be deleted sooner.</li>
        <li>Removing a student hides them and keeps their results. An owner can then delete them for good, which deletes their name, answers, scores and messages.</li>
        <li>When an account closes, its owner can ask us to delete all of it.</li>
        <li>Backup copies are deleted after <BackupDays />, so something you delete can stay in a backup until then.</li>
        <li>Invoices are kept after an account closes, for as long as tax law asks.</li>
        <li>Requests for an account are kept until we no longer need them, or until you ask us to delete yours.</li>
      </ul>
    ),
  },
  {
    id: "safe", title: "How we keep it safe",
    body: (
      <>
        <p>Passwords and PINs are stored scrambled. Repeated wrong guesses are blocked. Sign-in links work once and run out. Every request is checked against the account and the classes of the person making it.</p>
        <p>No service can promise that nothing will ever go wrong. If information in an account is exposed, we’ll tell its owner without delay, with what they need to report it. Where the law makes it our duty, we’ll tell the Nigeria Data Protection Commission within 72 hours of finding out.</p>
      </>
    ),
  },
  {
    id: "cookies", title: "Cookies",
    body: <p>We set one cookie when you sign in, to keep you signed in. A student’s lasts 12 hours and a teacher’s lasts 14 days. If an exam can’t be sent because the connection is down, the answers wait in that browser until they have been. There are no other cookies.</p>,
  },
  {
    id: "rights", title: "Your rights",
    body: (
      <>
        <p>You can ask to see what is kept about you or your child, to have it corrected or deleted, to have a copy, or to object to how it’s used. You can also take back consent you gave.</p>
        <p>If a school or centre enrolled you or your child, ask them first, because the records are theirs. They can do most of this in the app. If they don’t answer, write to us and we’ll help.</p>
        <p>You can also complain to the Nigeria Data Protection Commission at <a className="link" href="https://ndpc.gov.ng" rel="noreferrer" target="_blank">ndpc.gov.ng</a>.</p>
      </>
    ),
  },
  { id: "changes", title: "Changes to this policy", body: <p>If we change this page, the date at the top changes too. If a change matters to you, we’ll tell account owners before it starts.</p> },
  { id: "contact", title: "Contact us", body: <Contact /> },
];

export default function PrivacyPage() {
  return <Policy intro={<p>MathsMock runs exams, so it holds information about students, many of them children. This page says what we keep, why, and how to have it corrected or deleted.</p>} sections={SECTIONS} title="Privacy policy" updated="30 December 2026" />;
}
