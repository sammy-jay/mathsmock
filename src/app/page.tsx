import "./landing.css";

import { ArrowRight, Download, ShieldAlert } from "lucide-react";
import Link from "next/link";

import LiveDemo from "@/components/landing/LiveDemo";
import { Avatar, Brand, Person, Ring } from "@/components/ui";
import { plural } from "@/lib/exam";
import { seedQuestions } from "@/lib/questions";
import { subjectOf, subjectsIn, topicsIn, typeOf } from "@/lib/subjects";

const DEMO_IDS = ["MTH008", "MTH002", "MTH021", "MTH020"];
const TOPICS_SHOWN = 9;

/** One student's 12-minute exam. Times are in seconds from the start. */
const EXAM_SECONDS = 720;
const AWAY = [{ from: 252, to: 260 }, { from: 587, to: 610 }];
const EXAM_LOG = [
  { time: "0:00", text: "Exam opens in full screen" },
  { time: "4:12", text: "Switches to another tab", warning: "Warning 1 of 3" },
  { time: "4:20", text: "Comes back. The clock kept running" },
  { time: "9:47", text: "Leaves full screen", warning: "Warning 2 of 3" },
  { time: "11:30", text: "Submits, 10 of 10 answered" },
];
const SUBMITTED = 690;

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
  { title: "Set", copy: "Pick questions or write your own, choose a class and say when it opens." },
  { title: "Sit", copy: "Students sign in and take the paper once, while you watch." },
  { title: "Mark", copy: "Multiple choice marks itself. Written answers wait beside the mark scheme." },
];

const FAQ = [
  { question: "Who can sit an exam?", answer: "Only students you enrol. Each one gets a student ID and a PIN, which you can print as login slips. A set exam opens only for the classes you choose, between the times you choose, once per student." },
  { question: "Can each teacher have their own account?", answer: "Yes. The owner adds teachers and puts them in charge of classes. Each teacher signs in separately, sets exams for their own classes and sees only their own students. The owner sees everything." },
  { question: "Who can see our questions and results?", answer: "Your own team. Other schools, centres and families can’t see anything of yours. So that we can help someone who is locked out, MathsMock’s administrators can see who is enrolled: names, emails or student IDs, classes, when each person last signed in and how many exams they’ve set or finished. The admin pages don’t show questions, answers or scores." },
  { question: "I’m a parent. Is this for me?", answer: "Yes. A family account works the same way on a smaller scale: add your children, let them practise, set them papers and mark the written answers. You can add a tutor too." },
  { question: "Does it use the camera or microphone?", answer: "No. It records when a student leaves full screen or switches away from the exam, and shows the teacher their progress. Nothing else on the device is watched." },
  { question: "What happens if the internet or power goes off?", answer: "Answers are saved as the student works. If the page closes, they sign in again and carry on from the same question, with whatever time is left. If the exam can’t be sent at the end, it stays in the browser until they’re back online." },
  { question: "Can I use it for a university course?", answer: "Yes. Write questions under any course name and topic, multiple choice or written, and set them for a class." },
];

const across = (seconds: number) => `${(seconds / EXAM_SECONDS) * 100}%`;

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
          <h1>Sit the exam before the exam.</h1>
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
          <h2>A private exam hall for whoever you teach</h2>
          <div className="audience-grid">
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
          </div>
          <ol className="how">{STEPS.map((step, index) => <li key={step.title}><span aria-hidden="true" className="bubble bubble-shaded">{index + 1}</span><strong>{step.title}</strong><p>{step.copy}</p></li>)}</ol>
        </section>

        <section className="proctoring" id="proctoring">
          <div className="proctoring-copy">
            <h2>It feels like the hall, because the rules are real</h2>
            <p>The exam fills the screen and the clock doesn’t pause. Every time a student leaves, it’s recorded and they’re told so. At the limit you set, the paper is handed in as it stands.</p>
          </div>
          <figure>
            <figcaption>One student’s 12-minute exam, as an example</figcaption>
            <div aria-hidden="true" className="track">
              <span className="track-in" style={{ width: across(SUBMITTED) }} />
              {AWAY.map((gap, index) => <span className="track-away" key={gap.from} style={{ left: across(gap.from), width: `max(10px, ${across(gap.to - gap.from)})` }}><b>{index + 1}</b></span>)}
            </div>
            <ol className="log">
              {EXAM_LOG.map((entry) => (
                <li className={entry.warning ? "log-warning" : ""} key={entry.time}>
                  <span className="num">{entry.time}</span><p>{entry.text}</p>
                  {entry.warning && <b><ShieldAlert aria-hidden="true" size={17} /> {entry.warning}</b>}
                </li>
              ))}
            </ol>
          </figure>
        </section>

        <section className="teachers" id="teachers">
          <h2>The whole class on one screen</h2>
          <div className="bento">
            <article className="bento-live">
              <div><h3>Watch exams as they happen</h3><p>Time left, the question each student is on, what they’ve answered and any warnings.</p></div>
              <ul aria-hidden="true">
                {SITTING.map((student) => (
                  <li key={student.name}>
                    <Avatar name={student.name} />
                    <span><strong>{student.name}</strong>{student.warning ? <span className="tag tag-alert">1 warning</span> : <span className="hint num">{student.done} of 10</span>}</span>
                    <b className="num">{student.time}</b>
                    <span className="live-strip">{Array.from({ length: 10 }, (_, index) => <span className={`num ${index < student.done ? "done" : ""} ${index === student.done ? "here" : ""}`} key={index}>{index + 1}</span>)}</span>
                  </li>
                ))}
              </ul>
            </article>
            <article className="bento-topics">
              <div><h3>Know what to teach next</h3><p>Scores by topic show where the class is losing marks.</p></div>
              <ul aria-hidden="true">{WEAK.map((item) => <li key={item.topic}><span>{item.topic}</span><strong className="num">{item.percent}%</strong><span className="topic-track"><span style={{ width: `${item.percent}%` }} /></span></li>)}</ul>
            </article>
            <article className="bento-mark">
              <div><h3>Mark written answers quickly</h3><p>The mark scheme sits right under what the student wrote.</p></div>
              <div aria-hidden="true" className="sample-marks"><span>Marks out of 5</span><div className="segments">{[0, 1, 2, 3, 4, 5].map((mark) => <span aria-pressed={mark === 4} className="num" key={mark}>{mark}</span>)}</div></div>
            </article>
            <article className="bento-export">
              <div><h3>Take the results with you</h3><p>Export any list of scores to a spreadsheet for your records or for parents.</p></div>
              <span aria-hidden="true" className="sample-file"><Download size={22} /> ss3-gold-mock.csv</span>
            </article>
          </div>
        </section>

        <section className="subjects" id="subjects">
          <h2>Ready to sit today</h2>
          <ul>
            {subjectsIn(seedQuestions).map((subject) => {
              const own = seedQuestions.filter((question) => subjectOf(question) === subject);
              const theory = own.filter((question) => typeOf(question) === "theory").length;
              const topics = topicsIn(seedQuestions, subject);
              return (
                <li key={subject}>
                  <strong className="num">{own.length}</strong>
                  <div><h3>{subject}</h3><p>{plural(own.length, "question")}{theory > 0 && `, ${theory} of them written`}</p></div>
                  <p className="topic-tags">{topics.slice(0, TOPICS_SHOWN).map((topic) => <span key={topic}>{topic}</span>)}{topics.length > TOPICS_SHOWN && <span>{topics.length - TOPICS_SHOWN} more</span>}</p>
                </li>
              );
            })}
            <li>
              <strong aria-hidden="true">+</strong>
              <div><h3>Your own course</h3><p>As many as you add</p></div>
              <p>Teachers can write questions for any subject, from an SS3 elective to a first-year university module. Other schools never see them.</p>
            </li>
          </ul>
        </section>

        <section className="faq" id="questions">
          <h2>Before you ask</h2>
          <div>{FAQ.map((item) => <details key={item.question}><summary>{item.question}</summary><p>{item.answer}</p></details>)}</div>
        </section>

        <section className="closing">
          <h2>The first time should be practice.</h2>
          <Link className="btn btn-large btn-ink" href="/start">Get MathsMock <ArrowRight aria-hidden="true" size={20} /></Link>
        </section>
      </main>
      <footer className="landing-foot">
        <Brand />
        <p>Independent practice material. Not affiliated with any examination board.</p>
        <nav aria-label="Sign in"><Link href="/student">Student sign-in</Link><Link href="/staff/login">Teacher sign-in</Link></nav>
      </footer>
    </div>
  );
}
