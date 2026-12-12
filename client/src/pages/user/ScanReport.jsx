import { motion } from "framer-motion";
import { Link, useParams } from "react-router-dom";
import { CircleCheck, TriangleAlert } from "lucide-react";
import useData from "../../hooks/useData";
import { useAuth } from "../../context/Auth";
import {
  Load,
  Title,
  Badge,
  colors,
  risks,
  date,
} from "../../components/ui/Common";
import Url from "../../components/ui/Url";
export default function ScanReport() {
  const { admin } = useAuth(),
    { id } = useParams(),
    query = useData((admin ? "/admin" : "") + "/scans/" + id);
  return (
    <Load query={query}>
      {(s) => {
        const color = colors[risks.indexOf(s.classification)],
          n = s.securityChecks.length,
          f = s.detectedThreats.length;
        return (
          <>
            <Title title="Scan report" sub={date(s.scannedAt)} />
            <div className="panel flex items-center gap-7 flex-wrap">
              <div className="relative w-40">
                <svg viewBox="0 0 120 120" aria-hidden>
                  <circle
                    cx="60"
                    cy="60"
                    r="53"
                    stroke="#242a31"
                    strokeWidth="8"
                    fill="none"
                  />
                  <motion.circle
                    cx="60"
                    cy="60"
                    r="53"
                    stroke={color}
                    fill="none"
                    strokeWidth="8"
                    strokeLinecap="round"
                    transform="rotate(-90 60 60)"
                    initial={{ pathLength: 0 }}
                    animate={{ pathLength: s.riskScore / 100 }}
                    transition={{ duration: 0.8 }}
                  />
                </svg>
                <strong
                  className="absolute inset-0 grid place-content-center text-2xl"
                  style={{ color }}
                >
                  {s.riskScore}/100
                </strong>
              </div>
              <div className="flex-1 min-w-48 stack">
                <Badge risk={s.classification} />
                <h2 className="break-all">
                  <Url value={s.url} failed={s.detectedThreats} />
                </h2>
                <p>
                  {n - f} of {n} checks passed, {f} failed
                </p>
              </div>
            </div>
            <div className="panel stack">
              <h2>Recommended actions</h2>
              {s.recommendations.map((t) => (
                <div key={t}>{t}</div>
              ))}
              <p>
                This heuristic score is not a phishing probability. Low risk
                cannot guarantee safety, and legitimate addresses may trigger
                warnings.
              </p>
              <Link
                className="primary self-start"
                to={admin ? "/admin/scans" : "/scanner"}
              >
                {admin ? "Back to scans" : "Scan another URL"}
              </Link>
            </div>
            <h2>Security checks</h2>
            <div className="panel checks">
              {[...s.securityChecks]
                .sort((a, b) => a.passed - b.passed)
                .map((c) => (
                  <div key={c.name}>
                    <b className="flex items-center gap-2">
                      {c.passed ? (
                        <CircleCheck color={colors[0]} />
                      ) : (
                        <TriangleAlert color={colors[1]} />
                      )}{" "}
                      {c.name}
                      <span className="num ml-auto">
                        {c.passed ? "Passed" : "+" + c.weight}
                      </span>
                    </b>
                    {!c.passed && <p>{c.explanation}</p>}
                  </div>
                ))}
            </div>
          </>
        );
      }}
    </Load>
  );
}
