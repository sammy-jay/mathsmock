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
| Platform operator (you) | `/platform` | Create, pause and set student limits for customer accounts, answer access requests, and manage every teacher and student |
| Owner (school, centre or parent) | `/staff` | Add teachers, classes and students, set exams, and see everything in their account |
| Teacher | `/staff` | Set and mark exams for the classes they teach, and see only those classes |
| Student | `/student` | Sit the exams set for their classes, practise, and see their results |

`/` is the landing page, `/start` is the access request form, and `/join` is where an invited owner or teacher sets a password.

## Adding a customer

1. They fill in `/start`, or you choose **New account** at `/platform`.
2. You set their student limit and get a sign-in link. It works once and lasts 7 days. The app does not send email, so copy the link or share it on WhatsApp.
3. The owner opens the link, sets a password, and follows the checklist: create a class, add teachers, add students, set an exam.
4. Students get an ID and a PIN. PINs are shown once, so print the login slips or save the CSV. A lost PIN is replaced with a new one.

An email address can belong to only one account.

## Managing teachers and students across accounts

`/platform` has a page for every teacher and a page for every student. Search by name, email or student ID, and filter by account or by who has never signed in, needs a PIN, has not been seen for 30 days or was removed. From there you can:

- add teachers and students to any account, within its student limit
- make a new sign-in link for a teacher, or a new PIN for a student
- change a teacher's access, or remove and restore anyone

An account always keeps at least one owner. These pages show names, sign-in details, classes and how many exams each person has set or finished. They do not show questions, answers or scores, and the landing page tells customers so.

## How exams work

- An exam is set for one or more classes, with opening and closing times, a time limit and its own rules. Each student sits it once, unless a teacher allows a retake.
- The clock runs on the server. A student who refreshes or loses connection can sign in again and carry on with the time left.
- Students never receive the answer key before they submit. Multiple choice is marked on the server. Written answers wait for a teacher.
- Leaving full screen or switching tabs counts as a warning. The teacher decides how many are allowed and whether the exam is then submitted.
- Scores are released on submission or after the exam closes, as the teacher chooses.
- Students can also practise from the question bank, unless the owner turns practice off.

Mathematics, Physics and Further Mathematics questions are built in. Questions a customer writes stay private to that customer, in any subject.

## Records from before accounts existed

Exams, messages and questions saved by the earlier version stay in the database but are not shown anywhere until you move them into an account from `/platform`. Students then had only a name, so records with the same name become one student. The move cannot be undone.

## Checks

```bash
npm run lint
npx tsc --noEmit
npm run build
```
