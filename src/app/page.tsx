import "./landing.css";

import { ArrowRight, ShieldAlert } from "lucide-react";
import Link from "next/link";

import TryQuestion from "@/components/landing/TryQuestion";
import { Brand } from "@/components/ui";
import { plural } from "@/lib/exam";
import { seedQuestions } from "@/lib/questions";
import { subjectOf, subjectsIn, topicsIn, typeOf } from "@/lib/subjects";

const TRY_IDS = ["MTH011", "FM-009", "MTH002", "MTH008", "FM-014", "MTH020", "MTH016", "FM-017"];

const EXAM_LOG = [
  { time: "0:00", text: "Exam opens in full screen and the clock starts." },
  { time: "4:12", text: "Switches to another tab.", warning: "Warning 1 of 3" },
  { time: "4:20", text: "Returns. The clock kept running." },
  { time: "9:47", text: "Leaves full screen.", warning: "Warning 2 of 3" },
  { time: "11:30", text: "Submits with 10 of 10 answered." },
];

const FAQ = [
  { question: "Who can sit an exam?", answer: "Only students you enrol. Each one gets a student ID and a PIN, which you can print as login slips. A set exam opens only for the classes you choose, between the times you choose, once per student." },
  { question: "Can each teacher have their own account?", answer: "Yes. The owner adds teachers and puts them in charge of classes. Each teacher signs in separately, sets exams for their own classes and sees only their own students. The owner sees everything." },
  { question: "Can other schools see our questions or results?", answer: "No. Every school, centre and family has a private space. Questions you write, students you enrol and results you collect are visible only to your own team." },
  { question: "I’m a parent. Is this for me?", answer: "Yes. A family account works the same way on a smaller scale: add your children, let them practise, set them papers and mark the written answers. You can add a tutor too." },
  { question: "Does it use the camera or microphone?", answer: "No. It records when a student leaves full screen or switches away from the exam, and shows the teacher their progress. Nothing else on the device is watched." },
  { question: "What happens if the internet or power goes off?", answer: "Answers are saved as the student works. If the page closes, they sign in again and carry on from the same question, with whatever time is left. If the exam can’t be sent at the end, it stays in the browser until they’re back online." },
  { question: "Can I use it for a university course?", answer: "Yes. Write questions under any course name and topic, multiple choice or written, and set them for a class." },
];

export default function LandingPage() {
  const tryQuestions = TRY_IDS.flatMap((id) => seedQuestions.find((question) => question.id === id) ?? []);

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
          <Link className="btn btn-outline" href="/student">Student sign-in</Link>
          <Link className="btn btn-outline" href="/staff/login">Teacher sign-in</Link>
        </div>
      </header>

      <main>
        <section className="hero">
          <div className="hero-copy">
            <h1>Sit the exam <br />before the exam.</h1>
            <p>Timed, proctored exams for schools, tutorial centres and parents. Teachers set the paper, enrolled students sit it, and you see who’s ready.</p>
            <div className="hero-actions">
              <Link className="btn btn-primary btn-large" href="/start">Get MathsMock <ArrowRight aria-hidden="true" size={20} /></Link>
              <Link className="btn btn-outline btn-large" href="/student">I’m a student</Link>
            </div>
          </div>
          <TryQuestion questions={tryQuestions} />
        </section>

        <section className="audience" id="schools">
          <h2>A private exam hall for whoever you teach</h2>
          <div className="audience-grid">
            <article>
              <h3>Schools</h3>
              <p>Add your teachers and give each one their classes. An SS3 Physics teacher sets papers for SS3 Physics and marks them, while you see results across the whole school.</p>
            </article>
            <article>
              <h3>Tutorial centres</h3>
              <p>Run a mock for one exam group while another practises. Print login slips for a new intake in one go, and export scores to share with parents.</p>
            </article>
            <article>
              <h3>Parents</h3>
              <p>Give your children exam practice at home with real timing and real rules. See which topics they’re losing marks on, and bring in a tutor if you want one.</p>
            </article>
          </div>
          <ol className="how">
            <li><strong>Enrol</strong><span>Paste a list of names. Every student gets an ID and a PIN.</span></li>
            <li><strong>Set</strong><span>Pick questions from the bank or write your own, choose a class and say when it opens.</span></li>
            <li><strong>Sit</strong><span>Students sign in and take the paper once, while you watch live.</span></li>
            <li><strong>Mark</strong><span>Objective answers mark themselves. Written ones wait for you with the mark scheme.</span></li>
          </ol>
        </section>

        <section className="proctoring" id="proctoring">
          <div>
            <h2>It feels like the hall, because the rules are real</h2>
            <p>The exam fills the screen and the clock doesn’t pause. Every time a student leaves, it’s recorded, and they’re told so. At the limit the teacher has set, the paper is handed in as it stands.</p>
            <p>Teachers choose the time allowed, the warning limit, and when scores and solutions are released.</p>
          </div>
          <figure>
            <figcaption>One student’s exam, as an example</figcaption>
            <ol className="log">
              {EXAM_LOG.map((entry) => (
                <li className={entry.warning ? "log-warning" : ""} key={entry.time}>
                  <span className="num">{entry.time}</span>
                  <p>{entry.text}{entry.warning && <b><ShieldAlert aria-hidden="true" size={17} /> {entry.warning}</b>}</p>
                </li>
              ))}
            </ol>
          </figure>
        </section>

        <section className="teachers" id="teachers">
          <div className="teachers-inner">
            <h2>For teachers, the whole class on one screen</h2>
            <div className="teachers-grid">
              <article>
                <div className="sample" aria-hidden="true">
                  <div className="sample-row"><strong>Amina B.</strong><span className="num">06:41</span></div>
                  <div className="live-strip">{Array.from({ length: 10 }, (_, item) => <span className={`num ${item < 6 ? "done" : ""} ${item === 6 ? "here" : ""}`} key={item}>{item + 1}</span>)}</div>
                </div>
                <h3>Watch exams as they happen</h3>
                <p>See each student’s time left, the question they’re on, what they’ve answered and any warnings.</p>
              </article>
              <article>
                <div className="sample" aria-hidden="true">
                  <div className="sample-row"><span>Marks out of 5</span></div>
                  <div className="segments">{[0, 1, 2, 3, 4, 5].map((mark) => <span aria-pressed={mark === 4} className="num" key={mark}>{mark}</span>)}</div>
                </div>
                <h3>Mark written answers quickly</h3>
                <p>Objective papers mark themselves. For theory, the mark scheme sits right under the student’s answer.</p>
              </article>
              <article>
                <div className="sample" aria-hidden="true">
                  <div className="sample-row"><span>Logarithms</span><strong className="num">38%</strong></div>
                  <div className="topic-track"><span style={{ width: "38%" }} /></div>
                  <div className="sample-row"><span>Sets</span><strong className="num">81%</strong></div>
                  <div className="topic-track"><span style={{ width: "81%" }} /></div>
                </div>
                <h3>Know what to teach next</h3>
                <p>Scores by topic show where the class is losing marks. Export results to a spreadsheet for your records.</p>
              </article>
            </div>
            <Link className="btn btn-large btn-light" href="/start">Get MathsMock for your team</Link>
          </div>
        </section>

        <section className="subjects" id="subjects">
          <h2>Ready to sit today</h2>
          <ul>
            {subjectsIn(seedQuestions).map((subject) => {
              const own = seedQuestions.filter((question) => subjectOf(question) === subject);
              const theory = own.filter((question) => typeOf(question) === "theory").length;
              return (
                <li key={subject}>
                  <div><h3>{subject}</h3><p>{plural(own.length, "question")}{theory > 0 && `, ${theory} of them written theory`}</p></div>
                  <p>{topicsIn(seedQuestions, subject).join(", ")}</p>
                </li>
              );
            })}
            <li>
              <div><h3>Your own course</h3><p>As many as you add</p></div>
              <p>Teachers can write questions for any subject, from an SS3 elective to a first-year university module. They stay private to your school.</p>
            </li>
          </ul>
        </section>

        <section className="faq" id="questions">
          <h2>Before you ask</h2>
          <div>
            {FAQ.map((item) => <details key={item.question}><summary>{item.question}</summary><p>{item.answer}</p></details>)}
          </div>
        </section>

        <section className="closing">
          <h2>The first time should be practice.</h2>
          <Link className="btn btn-primary btn-large" href="/start">Get MathsMock <ArrowRight aria-hidden="true" size={20} /></Link>
        </section>
      </main>
      <footer className="landing-foot">
        <Brand />
        <p>Independent practice material. Not affiliated with any examination board.</p>
        <nav aria-label="Sign in"><Link className="link" href="/student">Student sign-in</Link><Link className="link" href="/staff/login">Teacher sign-in</Link></nav>
      </footer>
    </div>
  );
}
