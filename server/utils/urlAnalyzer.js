import { parse } from "tldts";
import { isIP } from "node:net";
export const limits = {
  suspicious: 30,
  high: 60,
  length: 100,
  subdomains: 3,
  hyphens: 3,
};
export function classify(n) {
  return n >= limits.high
    ? "High Risk"
    : n >= limits.suspicious
      ? "Suspicious"
      : "Low Risk";
}
const brands = [
  "paypal",
  "google",
  "amazon",
  "microsoft",
  "apple",
  "facebook",
  "netflix",
  "instagram",
];
const shorteners = [
  "bit.ly",
  "tinyurl.com",
  "t.co",
  "goo.gl",
  "ow.ly",
  "is.gd",
  "buff.ly",
  "rb.gy",
];
const rules = [
  [
    "HTTPS",
    15,
    (x) => x.u.protocol !== "https:",
    "HTTP leaves traffic unencrypted.",
  ],
  [
    "URL length",
    10,
    (x) => x.raw.length > limits.length,
    "Long addresses can hide important details.",
  ],
  [
    "IP address",
    30,
    (x) => isIP(x.host.replace(/^\[|\]$/g, "")),
    "Numeric addresses make ownership harder to recognise.",
  ],
  [
    "Subdomains",
    15,
    (x) => x.parts.subdomain?.split(".").length >= limits.subdomains,
    "Several nested labels can disguise the registered domain.",
  ],
  [
    "Sensitive keywords",
    15,
    (x) =>
      /verify|login|urgent|password|signin|suspend|confirm/i.test(x.decoded),
    "Account or urgency wording can be used to pressure visitors.",
  ],
  [
    "At sign",
    15,
    (x) => x.decoded.includes("@"),
    "An @ sign can make an address confusing.",
  ],
  [
    "Shortened link",
    30,
    (x) => shorteners.includes(x.parts.domain || x.host),
    "Short links conceal their final destination.",
  ],
  [
    "Hyphen count",
    15,
    (x) => x.host.split("-").length > limits.hyphens,
    "Several hyphens may imitate a familiar name.",
  ],
  [
    "Brand mismatch",
    35,
    (x) =>
      brands.some(
        (b) =>
          x.host.replaceAll("0", "o").replaceAll("1", "l").includes(b) &&
          x.parts.domainWithoutSuffix !== b,
      ),
    "A familiar brand appears outside its matching domain label.",
  ],
  [
    "Internationalised domain",
    30,
    (x) => x.host.includes("xn--"),
    "Encoded international names can contain lookalike characters.",
  ],
  [
    "Unusual encoding",
    20,
    (x) => /%25|%2f|%40|%00|(?:%[a-f\d]{2}){3}/i.test(x.raw),
    "Encoded separators or repeated escapes may conceal text.",
  ],
];
export function analyze(raw) {
  const reject = (message) => {
    throw Object.assign(new Error(message), { status: 400 });
  };
  if (
    typeof raw !== "string" ||
    raw.length > 2048 ||
    !/^https?:\/\/[^/\\?#\s]/i.test(raw) ||
    /[\s\\\x00-\x1f]/.test(raw) ||
    !URL.canParse(raw)
  )
    reject("Enter a valid HTTP or HTTPS address up to 2048 characters.");
  const u = new URL(raw);
  if (u.username || u.password || raw.split("/")[2].includes("@"))
    reject("Remove embedded credentials before scanning.");
  const host = u.hostname.replace(/\.$/, "");
  if (
    !host ||
    (!host.startsWith("[") &&
      host
        .split(".")
        .some(
          (s) => !/^([a-z0-9_]|[a-z0-9_][a-z0-9_-]{0,61}[a-z0-9_])$/i.test(s),
        ))
  )
    reject("Invalid hostname.");
  let decoded = raw;
  try {
    decoded = decodeURIComponent(raw);
  } catch {}
  const parts = parse(host, { allowPrivateDomains: true });
  const securityChecks = rules.map(([name, weight, test, explanation]) => ({
    name,
    weight,
    passed: !test({ raw, u, host, decoded, parts }),
    explanation,
  }));
  const failed = securityChecks.filter((c) => !c.passed);
  const riskScore = Math.min(
    100,
    failed.reduce((sum, c) => sum + c.weight, 0),
  );
  // Keep the report readable without retaining likely path credentials.
  const segments = u.pathname.split("/");
  const url =
    u.origin +
    segments
      .map((part, i) => {
        let value;
        try {
          value = decodeURIComponent(part);
        } catch {
          return "[hidden]";
        }
        const privateKey =
          /^(token|reset(?:-password)?|invite|auth|verify|key|secret|session|otp|password|code|access_token)$/i;
        return privateKey.test(segments[i - 1]) ||
          /[;=@/]/.test(value) ||
          value.length >= 24 ||
          /^(?=.*[a-z])(?=.*[0-9])[a-z0-9_-]{14,}$/i.test(value)
          ? "[hidden]"
          : part;
      })
      .join("/");
  return {
    url,
    riskScore,
    classification: classify(riskScore),
    securityChecks,
    detectedThreats: failed.map((c) => c.name),
    recommendations: [
      riskScore >= 30
        ? "Avoid opening this link. Use a trusted bookmark instead."
        : "Check the registered domain before continuing.",
      "Confirm unexpected requests through a separate, trusted channel.",
    ],
  };
}
