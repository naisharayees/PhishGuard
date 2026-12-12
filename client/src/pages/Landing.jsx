import { Link } from "react-router-dom";
import { useState } from "react";
import {
  ScanLine,
  ChartNoAxesCombined,
  GraduationCap,
  Menu,
  X,
} from "lucide-react";
import Lens from "../components/layout/Lens";
import Backdrop from "../components/ui/Backdrop";
import { Logo } from "../components/ui/Common";
import { useAuth } from "../context/Auth";

const features = [
  [
    ScanLine,
    "URL threat scanning",
    "Check for misleading domains, unusual encoding and other warning signs.",
  ],
  [
    ChartNoAxesCombined,
    "Detailed risk reports",
    "See which checks triggered a warning and how each affected your score.",
  ],
  [
    GraduationCap,
    "Security awareness",
    "Build safer browsing habits with practical lessons and a short quiz.",
  ],
];
const steps = [
  [
    "Paste a URL",
    "Copy an HTTP or HTTPS address without opening it. Remove personal details first.",
  ],
  [
    "Check for warning signs",
    "PhishGuard analyses the text against 11 weighted rules without contacting the website.",
  ],
  [
    "Review the evidence",
    "Read the warnings and recommended actions. A low score cannot guarantee safety.",
  ],
];

export default function Landing() {
  const [open, set] = useState(false),
    { user, admin } = useAuth();
  const start = user ? (admin ? "/admin" : "/dashboard") : "/register";
  return (
    <div className="landing">
      <div className="top">
        <div className="wrap row">
          <Logo />
          <nav className={open ? "visible" : ""} onClick={() => set(false)}>
            <a href="#features">Features</a>
            <a href="#how">How it works</a>
            <a href="#awareness">Awareness</a>
          </nav>
          <div className="flex items-center gap-4">
            {!user && (
              <Link to="/login" className="signin">
                Log in
              </Link>
            )}
            <Link className="btn" to={start}>
              {user ? "Dashboard" : "Get started"}
            </Link>
            <button
              aria-label="Menu"
              aria-expanded={open}
              className="mobile"
              onClick={() => set(!open)}
            >
              {open ? <X /> : <Menu />}
            </button>
          </div>
        </div>
      </div>
      <main>
        <div className="backdrop">
          <Backdrop />
          <section className="wrap hero">
            <div>
              <h1>Detect phishing before you click</h1>
              <p>
                Paste a suspicious link and see which of 11 warning signs it
                trips, without ever opening it.
              </p>
              <div className="flex flex-wrap gap-3">
                <Link
                  to={user && !admin ? "/scanner" : start}
                  className="primary"
                >
                  {admin ? "Open dashboard" : "Start scanning"}
                </Link>
                <a className="btn" href="#how">
                  How it works
                </a>
              </div>
            </div>
            <Lens />
          </section>
        </div>
        <section className="wrap section split" id="features">
          <h2>Tools for safer browsing</h2>
          <ul className="list">
            {features.map(([Icon, title, copy]) => (
              <li key={title}>
                <Icon />
                <div>
                  <h3>{title}</h3>
                  <p>{copy}</p>
                </div>
              </li>
            ))}
          </ul>
        </section>
        <section id="how" className="wrap section">
          <h2>From link to risk report</h2>
          <ol className="steps">
            {steps.map(([title, copy]) => (
              <li key={title}>
                <h3>{title}</h3>
                <p>{copy}</p>
              </li>
            ))}
          </ol>
        </section>
        <section id="awareness" className="wrap section split callout">
          <h2>Pause before you click</h2>
          <div>
            <p>
              Phishing messages often create urgency to trick you into sharing
              private information. Verify unexpected requests through a trusted
              channel.
            </p>
            <Link to={user && !admin ? "/awareness" : start} className="btn">
              {user ? "Continue" : "Create a free account"}
            </Link>
          </div>
        </section>
      </main>
      <footer className="wrap row">
        <Logo />
        <p>Heuristic URL analysis</p>
      </footer>
    </div>
  );
}
