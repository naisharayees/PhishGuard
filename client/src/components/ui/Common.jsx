import { Link } from "react-router-dom";
import { ShieldCheck, Eye, EyeOff } from "lucide-react";
import { useState } from "react";
export const risks = ["Low Risk", "Suspicious", "High Risk"];
export const colors = ["#62cfa6", "#e6b15c", "#ee7b89"];
export const date = (value) => new Date(value).toLocaleString();
export function Badge({ risk }) {
  return (
    <span className="badge" style={{ color: colors[risks.indexOf(risk)] }}>
      {risk}
    </span>
  );
}
export function Logo() {
  return (
    <Link to="/" className="logo">
      <ShieldCheck />
      PhishGuard
    </Link>
  );
}
export function Load({ query, children }) {
  return query.error ? (
    <div className="panel">
      {query.error} <button onClick={query.reload}>Retry</button>
    </div>
  ) : query.data ? (
    children(query.data)
  ) : (
    <div role="status" className="panel animate-pulse stack">
      <span className="sr-only">Loading…</span>
      <div className="h-5 w-1/3 rounded bg-white/10" />
      <div className="h-4 w-4/5 rounded bg-white/5" />
      <div className="h-4 w-1/2 rounded bg-white/5" />
    </div>
  );
}
export function Field({ label, name, type = "text", ...props }) {
  const [show, set] = useState(false);
  return (
    <label>
      {label}
      <span className="relative block">
        <input name={name} type={show ? "text" : type} required {...props} />
        {type === "password" && (
          <button
            type="button"
            className="peek"
            aria-label={show ? "Hide password" : "Show password"}
            onClick={() => set(!show)}
          >
            {show ? <EyeOff /> : <Eye />}
          </button>
        )}
      </span>
    </label>
  );
}
export function Avatar({ user }) {
  return (
    <span className="avatar">
      {user.name
        .split(/\s+/)
        .slice(0, 2)
        .map((n) => n[0])
        .join("")
        .toUpperCase()}
    </span>
  );
}
export function Title({ title, sub }) {
  return (
    <header>
      <h1>{title}</h1>
      <p>{sub}</p>
    </header>
  );
}
