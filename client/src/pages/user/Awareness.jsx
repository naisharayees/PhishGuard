import { useState } from "react";
import {
  Fish,
  Target,
  Link2,
  Mail,
  Lock,
  LifeBuoy,
  Globe,
  Check,
  X,
  ExternalLink,
} from "lucide-react";
import { Title, Load } from "../../components/ui/Common";
import useData from "../../hooks/useData";
import api from "../../services/api";
import { Performance } from "./Profile";
const topics = [
  [
    Fish,
    "What is phishing?",
    "Someone pretends to be a trusted person or organisation to convince you to share information, send money or install software.",
  ],
  [
    Target,
    "Common attacks",
    "Spear phishing uses personal details to target one person. Voice phishing uses calls. A fake invoice may impersonate a familiar vendor.",
  ],
  [
    Link2,
    "Reading a URL",
    "Look at the hostname before the first path slash. In shop.example.org/account, example.org is the registered domain. Watch for swapped letters and unfamiliar endings.",
  ],
  [
    Mail,
    "Email and SMS",
    "Unexpected delivery fees and urgent account alerts deserve a pause. Check requests in the official app instead of following a message link.",
  ],
  [
    Lock,
    "Protect your information",
    "Use unique passwords and multi-factor authentication. Keep verification codes private, even when a caller knows your details.",
  ],
  [
    LifeBuoy,
    "After clicking a suspicious link",
    "Close the page. If you entered a password, change it on a trusted device and sign out other sessions. Contact your bank about exposed payment details. Update security software and run a scan if you suspect a download.",
  ],
  [
    Globe,
    "Safe browsing",
    "Keep your browser updated, bookmark important sites and pay attention to browser warnings. HTTPS alone cannot establish who runs a site.",
  ],
];
export default function Awareness() {
  const quiz = useData("/quiz/questions"),
    history = useData("/quiz/results");
  const [answers, set] = useState([]),
    [result, save] = useState(null),
    [busy, wait] = useState(false);
  async function choose(i) {
    const next = [...answers, i];
    if (next.length < quiz.data.length) return set(next);
    wait(true);
    try {
      save(await api.post("/quiz/results", { answers: next }));
      history.reload();
    } catch {
    } finally {
      wait(false);
    }
  }
  return (
    <>
      <Title
        title="Awareness centre"
        sub="Learn to recognise phishing, then test your judgement."
      />
      <div className="twos items-start">
        <div className="stack">
          {topics.map(([Icon, title, copy]) => (
            <details key={title} className="panel">
              <summary>
                <Icon />
                {title}
              </summary>
              <p>{copy}</p>
            </details>
          ))}
          <a
            className="external"
            href="https://consumer.ftc.gov/articles/how-recognize-avoid-phishing-scams"
          >
            FTC phishing guidance <ExternalLink />
          </a>
        </div>
        <div className="stack">
          <Load query={quiz}>
            {(questions) => (
              <section className="panel stack">
                <h3 className="muted">Awareness quiz</h3>
                {result ? (
                  <>
                    <h2>
                      You scored {result.score}/{result.totalQuestions}
                    </h2>
                    {result.review.map((r) => (
                      <div key={r.question}>
                        <b className={r.correct ? "answer ok" : "answer no"}>
                          {r.correct ? (
                            <Check aria-label="Correct" />
                          ) : (
                            <X aria-label="Wrong" />
                          )}
                          {r.question}
                        </b>
                        <p>
                          {r.answer}. {r.why}
                        </p>
                      </div>
                    ))}
                    <button
                      className="primary"
                      onClick={() => {
                        save(null);
                        set([]);
                      }}
                    >
                      Retry quiz
                    </button>
                  </>
                ) : (
                  <>
                    <p>
                      Question {answers.length + 1} of {questions.length}
                    </p>
                    <progress
                      className="w-full"
                      max={questions.length}
                      value={answers.length + 1}
                    />
                    <h2>{questions[answers.length].question}</h2>
                    {questions[answers.length].options.map((o, i) => (
                      <button key={o} disabled={busy} onClick={() => choose(i)}>
                        {o}
                      </button>
                    ))}
                  </>
                )}
              </section>
            )}
          </Load>
          <Performance query={history} />
        </div>
      </div>
    </>
  );
}
