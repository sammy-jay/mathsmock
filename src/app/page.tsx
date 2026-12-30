import "./landing.css";

import { ArrowRight, Download } from "lucide-react";
import Link from "next/link";
import { Fragment } from "react";

import ExamTrack from "@/components/landing/ExamTrack";
import LiveDemo from "@/components/landing/LiveDemo";
import { Count, Reveal, Track } from "@/components/motion";
import { Avatar, Brand, Person, Ring } from "@/components/ui";
import { seedQuestions } from "@/lib/questions";
import { subjectsIn } from "@/lib/subjects";
import type { Level } from "@/lib/types";

const DEMO_IDS = ["MTH008", "MTH002", "MTH021", "MTH020"];
const HEADLINE = "Sit the exam before the exam.".split(" ");

const STAFF = [
  { name: "Mrs Adeyemi", classes: "SS3 Gold and SS3 Blue Maths" },
  { name: "Mr Ibrahim", classes: "SS3 Physics" },
  { name: "Ms Eze", classes: "SS2 Further Maths" },
];
const SLIPS = [
  { name: "Chidi O.", id: "KTR7-0012", pin: "482 916" },
  { name: "Halima S.", id: "KTR7-0013", pin: "057 338" },
];
const SITTING = [
  { name: "Amina Bello", time: "06:41", done: 6, warning: false },
  { name: "Tobi Lawal", time: "06:38", done: 8, warning: true },
  { name: "Grace Udo", time: "06:35", done: 5, warning: false },
  { name: "Musa Garba", time: "06:29", done: 9, warning: false },
];
const WEAK = [{ topic: "Logarithms", percent: 38 }, { topic: "Number Bases", percent: 52 }, { topic: "Sets", percent: 81 }];

const STEPS = [
  { title: "Enrol", copy: "Paste a list of names. Every student gets an ID and a PIN." },
  { title: "Set", copy: "Pick questions, write your own or bring in a Word file, choose a class and say when it opens." },
  { title: "Sit", copy: "Students sign in and take the paper once, while you watch." },
  { title: "Mark", copy: "Multiple choice marks itself. Written answers wait beside the mark scheme." },
];

const FAQ = [
  { question: "Who can sit an exam?", answer: "Only students you enrol. Each one gets a student ID and a PIN, which you can print as login slips. A set exam opens only for the classes you choose, between the times you choose, once per student." },
  { question: "Can each teacher have their own account?", answer: "Yes. The owner adds teachers and puts them in charge of classes. Each teacher signs in separately, sets exams for their own classes and sees only their own students. The owner sees everything." },
  { question: "Do the questions follow the Nigerian curriculum?", answer: "The subjects are the ones NERDC lists for each class, and the topics come from schemes of work that schools use with them. The questions are our own. They aren’t past papers, and NERDC, WAEC and NECO haven’t reviewed them. A teacher can keep any question out of practice." },
  { question: "We already have our own questions. Do we type them all in again?", answer: "No. Paste them, or open a Word, Excel or text file. MathsMock finds the questions, options and answers, and you check them before anything is saved. You can add a diagram or graph to any question." },
  { question: "Who can see our questions and results?", answer: "Your own team. Other schools, centres and families can’t see anything of yours. So that we can help someone who is locked out, MathsMock’s administrators can see who is enrolled: names, emails or student IDs, classes, when each person last signed in and how many exams they’ve set or finished. The admin pages don’t show questions, answers or scores. The privacy policy has the details." },
  { question: "I’m a parent. Is this for me?", answer: "Yes. A family account works the same way on a smaller scale: add your children, let them practise, set them papers and mark the written answers. You can add a tutor too." },
  { question: "Does it use the camera or microphone?", answer: "No. It records when a student leaves full screen or switches away from the exam, and shows the teacher their progress. Nothing else on the device is watched." },
  { question: "What happens if the internet or power goes off?", answer: "Answers are saved as the student works. If the page closes, they sign in again and carry on from the same question, with whatever time is left. If the exam can’t be sent at the end, it stays in the browser until they’re back online." },
  { question: "Can I use it for a university course?", answer: "Yes. Write questions under any course name and topic, multiple choice or written, and set them for a class." },
];

const HALVES: { caption: string; levels: Level[] }[] = [
  { caption: "Junior secondary", levels: ["JSS1", "JSS2", "JSS3"] },
  { caption: "Senior secondary", levels: ["SS1", "SS2", "SS3"] },
];

export default function LandingPage() {
  const demoQuestions = DEMO_IDS.flatMap((id) => seedQuestions.find((question) => question.id === id) ?? []);

  return (
    <div className="landing">
      <header className="landing-bar">
        <Brand />
        <nav aria-label="Main">
          <a href="#schools">Who it’s for</a>
          <a href="#proctoring">Proctoring</a>
          <a href="#teachers">For teachers</a>
          <a href="#subjects">Subjects</a>
          <a href="#questions">Questions</a>
        </nav>
        <div className="landing-signin">
          <Link className="btn btn-ghost" href="/student">Student sign-in</Link>
          <Link className="btn btn-ghost" href="/staff/login">Teacher sign-in</Link>
        </div>
      </header>

      <main>
        <section className="hero">
          <h1>{HEADLINE.map((word, index) => <Fragment key={index}><span className="hero-word"><span style={{ animationDelay: `${index * 0.06}s` }}>{word}</span></span> </Fragment>)}</h1>
          <div className="hero-row">
            <p>Timed, proctored exams for schools, tutorial centres and parents. Teachers set the paper, enrolled students sit it, and you see who’s ready.</p>
            <div className="hero-actions">
              <Link className="btn btn-yellow btn-large" href="/start">Get MathsMock <ArrowRight aria-hidden="true" size={20} /></Link>
              <Link className="btn btn-ghost btn-large" href="/student">I’m a student</Link>
            </div>
          </div>
        </section>
        <div className="demo-band"><LiveDemo questions={demoQuestions} /></div>

        <section className="audience" id="schools">
          <Reveal as="h2">A private exam hall for whoever you teach</Reveal>
          <Reveal className="audience-grid" pick=":scope > *">
            <article className="for-schools">
              <h3>Schools</h3>
              <p>Add your teachers and give each one their classes. They set and mark their own papers while you see results across the whole school.</p>
              <ul aria-hidden="true" className="sample">{STAFF.map((person) => <li key={person.name}><Person detail={person.classes} name={person.name} /></li>)}</ul>
            </article>
            <article className="for-centres">
              <h3>Tutorial centres</h3>
              <p>Enrol a new intake in one go and hand out login slips. Run a mock for one group while another practises.</p>
              <ul aria-hidden="true" className="sample-slips">{SLIPS.map((slip) => <li key={slip.id}><strong>{slip.name}</strong><span>Student ID <b>{slip.id}</b></span><span>PIN <b>{slip.pin}</b></span></li>)}</ul>
            </article>
            <article className="for-parents">
              <h3>Parents</h3>
              <p>Give your children exam practice at home with real timing. See where the marks are going, and bring in a tutor if you want one.</p>
              <div aria-hidden="true" className="sample sample-child"><Ring percent={72} size={92} /><p><strong>Zainab</strong><span>Work on Logarithms next</span></p></div>
            </article>
          </Reveal>
          <Reveal as="ol" className="how" pick=":scope > *" step={0.14}>{STEPS.map((step, index) => <li key={step.title}><span aria-hidden="true" className="bubble bubble-shaded">{index + 1}</span><strong>{step.title}</strong><p>{step.copy}</p></li>)}</Reveal>
        </section>

        <section className="proctoring" id="proctoring">
          <Reveal className="proctoring-copy" pick=":scope > *">
            <h2>It feels like the hall, because the rules are real</h2>
            <p>The exam fills the screen and the clock doesn’t pause. Every time a student leaves, it’s recorded and they’re told so. At the limit you set, the paper is handed in as it stands.</p>
          </Reveal>
          <ExamTrack />
        </section>

        <section className="teachers" id="teachers">
          <Reveal as="h2">The whole class on one screen</Reveal>
          <Reveal className="bento" pick=":scope > *">
            <article className="bento-live">
              <div><h3>Watch exams as they happen</h3><p>Time left, the question each student is on, what they’ve answered and any warnings.</p></div>
              <ul aria-hidden="true">
                {SITTING.map((student) => (
                  <li key={student.name}>
                    <Avatar name={student.name} />
                    <span><strong>{student.name}</strong>{student.warning ? <span className="tag tag-alert">1 warning</span> : <span className="hint num">{student.done} of 10</span>}</span>
                    <b className="num">{student.time}</b>
                    <Reveal as="span" className="live-strip" pick=".done" step={0.05}>{Array.from({ length: 10 }, (_, index) => <span className={`num ${index < student.done ? "done" : ""} ${index === student.done ? "here" : ""}`} key={index}>{index + 1}</span>)}</Reveal>
                  </li>
                ))}
              </ul>
            </article>
            <article className="bento-topics">
              <div><h3>Know what to teach next</h3><p>Scores by topic show where the class is losing marks.</p></div>
              <ul aria-hidden="true">{WEAK.map((item) => <li key={item.topic}><span>{item.topic}</span><strong className="num">{item.percent}%</strong><Track percent={item.percent} /></li>)}</ul>
            </article>
            <article className="bento-mark">
              <div><h3>Mark written answers quickly</h3><p>The mark scheme sits right under what the student wrote.</p></div>
              <div aria-hidden="true" className="sample-marks"><span>Marks out of 5</span><div className="segments">{[0, 1, 2, 3, 4, 5].map((mark) => <span aria-pressed={mark === 4} className="num" key={mark}>{mark}</span>)}</div></div>
            </article>
            <article className="bento-export">
              <div><h3>Take the results with you</h3><p>Export any list of scores to a spreadsheet for your records or for parents.</p></div>
              <span aria-hidden="true" className="sample-file"><Download size={22} /> ss3-gold-mock.csv</span>
            </article>
          </Reveal>
        </section>

        <section className="subjects" id="subjects">
          <Reveal as="h2">From JSS1 to SS3</Reveal>
          <Reveal className="subjects-lead">
            <strong className="num"><Count value={seedQuestions.length} /></strong>
            <p>questions are ready to use, across {subjectsIn(seedQuestions).length} subjects. Each one is written for a class, on topics that class is taught, with an answer and its working or mark scheme.</p>
          </Reveal>
          <Reveal className="subject-tables" pick=":scope > *">
            {HALVES.map(({ caption, levels }) => (
              <table key={caption}>
                <caption>{caption}</caption>
                <thead><tr><th scope="col">Subject</th>{levels.map((level) => <th className="num" key={level} scope="col">{level}</th>)}</tr></thead>
                <tbody>
                  {subjectsIn(seedQuestions.filter((question) => question.level && levels.includes(question.level))).map((subject) => (
                    <tr key={subject}>
                      <th scope="row">{subject}</th>
                      {levels.map((level) => <td className="num" key={level}>{seedQuestions.filter((question) => question.subject === subject && question.level === level).length}</td>)}
                    </tr>
                  ))}
                </tbody>
              </table>
            ))}
          </Reveal>
          <p className="subjects-own"><strong>Teach something else?</strong> Teachers can write or import questions for any subject, from a trade course to a first-year university module. Other schools never see them.</p>
        </section>

        <section className="faq" id="questions">
          <Reveal as="h2">Before you ask</Reveal>
          <div>{FAQ.map((item) => <details key={item.question}><summary>{item.question}</summary><p>{item.answer}</p></details>)}</div>
        </section>

        <section className="closing">
          <Reveal as="h2">The first time should be practice.</Reveal>
          <Link className="btn btn-large btn-ink" href="/start">Get MathsMock <ArrowRight aria-hidden="true" size={20} /></Link>
        </section>
      </main>
      <footer className="landing-foot">
        <Brand />
        <p>Independent practice material. Not affiliated with any examination board.</p>
        <nav aria-label="More"><Link href="/student">Student sign-in</Link><Link href="/staff/login">Teacher sign-in</Link><Link href="/privacy">Privacy</Link><Link href="/terms">Terms</Link></nav>
      </footer>
    </div>
  );
}
