# MathsMock

Timed, proctored exams for schools, tutorial centres and families. Each customer has a private account with its own teachers, classes, students, questions and results. Nobody can sit an exam without being enrolled.

## Setup

1. Install dependencies with `npm install`.
2. Copy `.env.example` to `.env.local` (do not overwrite an existing `.env`).
3. Fill in the values:
   - `MONGODB_URI`: your MongoDB connection string. The app does not work without it.
   - `MONGODB_DB`: the database name. Defaults to `mathsmock`.
   - `ADMIN_USERNAME` and `ADMIN_PASSWORD`: your own sign-in for `/platform`. Schools and teachers never use these.
   - `AUTH_SECRET`: a long random value, at least 32 characters.
4. Start the app with `npm run dev`, then open `http://localhost:3000`.

Keep `.env` and `.env.local` private. Only `.env.example` belongs in source control.

## Who uses what

| Person | Page | What they can do |
| --- | --- | --- |
| Platform operator (you) | `/platform` | Create, pause and set student limits for customer accounts, answer access requests, keep track of payments, and manage every teacher, parent and student |
| Owner (school, centre or parent) | `/staff` | Add teachers, classes and students, set exams, and see everything in their account |
| Teacher | `/staff` | Set and mark exams for the classes they teach, and see only those classes |
| Student | `/student` | Sit the exams set for their classes, practise, and see their results |

`/` is the landing page, `/start` is the access request form, and `/join` is where an invited owner or teacher sets a password.

## Adding a customer

1. They fill in `/start`, or you choose **New account** at `/platform`. Requests wait under **Requests**, where you can set up the account or dismiss them.
2. You set their student limit and get a sign-in link. It works once and lasts 7 days. With email set up, it is sent for you. You can also copy it or share it on WhatsApp.
3. The owner opens the link, sets a password, agrees to the terms, and follows the checklist: create a class, add teachers, add students, set an exam.
4. Students get an ID and a PIN. PINs are shown once, so print the login slips or save the CSV. With email set up, parents whose address was given can be sent them too. A lost PIN is replaced with a new one.

An email address can belong to only one account.

## Managing accounts

**Accounts** at `/platform` lists schools, tutorial centres and families, together or one kind at a time. Open one to see how much it is used, its payments, teachers and classes, and to:

- call, WhatsApp or email its owner, once you have added a phone number
- keep private notes that only you can see
- make an invoice and record a payment
- change its type, student limit or end date
- pause it, turn it back on or delete it

## Managing teachers, parents and students

`/platform` has a page each for teachers, parents and students across every account. Search by name, email or student ID, and filter by account or by things like who has never signed in, needs a PIN or was removed. **Parents** lists the owners of family accounts, and anyone whose email is on a student's record at a school or centre. From these pages you can:

- add teachers and students to any account, within its student limit
- make a new sign-in link for a teacher, or a new PIN for a student
- change the parent's email on a student's record
- go from a parent to their children, or set up a family account for them
- change a teacher's access, or remove and restore teachers and students

An account always keeps at least one owner. These pages show names, sign-in details, classes and how many exams each person has set or finished. They do not show questions, answers or scores, and the landing page tells customers so.

Removing a person only hides them. When a family asks for a child's records to be deleted, remove the student and then choose **Delete for good**. A whole account can be deleted the same way once it is paused. Its invoices are kept.

## Services you can switch on

Each of these stays off until its keys are set, and the rest of the app works without it. `.env.example` lists them all. **Settings** at `/platform` shows which are on, and has buttons that try email and backups for real.

| Service | Set | What it does |
| --- | --- | --- |
| Email ([Resend](https://resend.com)) | `RESEND_API_KEY`, `MAIL_FROM`, `APP_URL` | Sends sign-in links, password resets, parents' logins, invoices, receipts and renewal reminders. `MAIL_FROM` must use a domain you have verified with Resend |
| Online payment ([Paystack](https://paystack.com)) | `PAYSTACK_SECRET_KEY` | Lets owners pay invoices by card or transfer. In Paystack, set the webhook URL to `https://your-address/api/webhooks/paystack` |
| Backups | `BACKUP_S3_ENDPOINT`, `BACKUP_S3_BUCKET`, `BACKUP_S3_ACCESS_KEY_ID`, `BACKUP_S3_SECRET_ACCESS_KEY` | Copies the database to S3-style storage each day and deletes copies older than `BACKUP_KEEP_DAYS` (30) |
| Daily jobs | `CRON_SECRET` | Runs the backup and the reminders. `vercel.json` schedules them on Vercel. Anywhere else, call `/api/cron/daily` once a day with the header `Authorization: Bearer <CRON_SECRET>` |
| Error alerts | `ALERT_EMAIL` | Emails you when something breaks, at most once an hour for each problem. Errors are listed under Settings either way |

Point an uptime monitor at `/api/health` to hear when the app or its database is down. It answers 503 when the database can't be reached.

## Billing

Set your plans under **Billing** at `/platform`, and your bank account under **Settings**. No prices are built in. **Billing** also shows what was paid in each of the last 12 months, what is owed and what is overdue.

- An owner chooses a plan and a number of students on their own **Billing** page, which makes an invoice. You can also make one for any amount.
- When it is paid, the account's end date and student limit change by themselves. Paystack payments are checked with Paystack before they count. Record bank transfers yourself by opening the invoice.
- Owners are reminded 14 and 3 days before the end, on the day, and when the extra week is over. After that week the account can't publish exams, add students or use practice. Everyone can still sign in, sit exams already published and see results.
- An account with no end date never runs out. That includes every account made before billing existed.

## Backing up and restoring

```bash
npm run backup                              # saves a copy in backups/
npm run restore -- backups/<folder> <name>  # puts it into a new, empty database
```

These need Node.js 22.18 or later. Restoring never writes over existing records: restore into a new database name, check it, then change `MONGODB_DB` to it. To use a backup from storage, download its folder first. Backups hold children's names and results, so keep them private. Sign-ins and unused links are left out.

## Privacy and terms

`/privacy` and `/terms` describe what the app does, written with the Nigeria Data Protection Act 2023 in mind. They show the business details from **Settings**. They are a starting point and not legal advice, so have a lawyer check them before you rely on them, and change them when the app changes what it keeps.

## How exams work

- An exam is set for one or more classes, with opening and closing times, a time limit and its own rules. Each student sits it once, unless a teacher allows a retake.
- The clock runs on the server. A student who refreshes or loses connection can sign in again and carry on with the time left.
- Students never receive the answer key before they submit. Multiple choice is marked on the server. Written answers wait for a teacher.
- Leaving full screen or switching tabs counts as a warning. The teacher decides how many are allowed and whether the exam is then submitted.
- Scores are released on submission or after the exam closes, as the teacher chooses.
- Students can also practise from the question bank, unless the owner turns practice off.

About 3,800 questions in 23 subjects are built in, for every class from JSS1 to SS3. Subjects follow NERDC's list for the curriculum that began in September 2025. The topics for each class come from unified schemes of work. The questions are original.

- `src/lib/bank/papers` holds questions written one to a line. `src/lib/bank/worked` holds kinds of calculation, each with several sets of numbers. `src/lib/bank/paper.ts` explains both formats.
- Past exams refer to a question by its id, so never change a question's number or reuse one. Add new questions with the next number, and new sets of numbers at the end of their list.
- A class can have a year. Practice and new exams then start with questions for that year. Without one, it is worked out from the class name.
- Practice prefers questions a student hasn't seen, and doesn't repeat a kind of calculation until every kind has come up.

Questions a customer writes stay private to that customer, in any subject.

Teachers can import a whole paper from a Word, Excel, CSV or text file, or paste it, and check every question before it is added. Any question can have a picture. Pictures are kept in the database and only shown to people in that account.

## Records from before accounts existed

Exams, messages and questions saved by the earlier version stay in the database but are not shown anywhere until you move them into an account from `/platform`. Students then had only a name, so records with the same name become one student. The move cannot be undone.

## Checks

```bash
npm run lint
npx tsc --noEmit
npm run build
```
