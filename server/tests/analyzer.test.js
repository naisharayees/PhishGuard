import test from "node:test";
import assert from "node:assert/strict";
import { analyze, classify } from "../utils/urlAnalyzer.js";
for (const [url, rule] of [
  ["https://www.google.com", null],
  ["http://example.org", "HTTPS"],
  ["https://192.0.2.1", "IP address"],
  ["https://example.net/login", "Sensitive keywords"],
  ["https://a.b.c.example.org", "Subdomains"],
  ["https://bit.ly/sample", "Shortened link"],
  ["https://paypal.example.com", "Brand mismatch"],
  ["https://bücher.example", "Internationalised domain"],
  ["https://example.com/%2F", "Unusual encoding"],
  ["https://a-b-c-d.example.org", "Hyphen count"],
  ["https://example.com/@me", "At sign"],
  ["https://example.com/" + "x".repeat(110), "URL length"],
])
  test(rule || "Official HTTPS", () => {
    const a = analyze(url);
    assert.deepEqual(a, analyze(url));
    if (rule) assert.ok(a.detectedThreats.includes(rule));
    else assert.equal(a.riskScore, 0);
  });
test("Invalid input and credentials", () => {
  for (const s of [
    "junk",
    "ftp://example.com",
    "https://me:pass@example.com",
    {},
    null,
  ])
    assert.throws(() => analyze(s));
});
test("Boundaries", () =>
  assert.deepEqual([0, 29, 30, 59, 60, 100].map(classify), [
    "Low Risk",
    "Low Risk",
    "Suspicious",
    "Suspicious",
    "High Risk",
    "High Risk",
  ]));
test("Private query, fragment and likely path credentials are discarded", () => {
  const s = analyze(
    "https://example.org/reset/topsecret?key=private#hiddenfragment",
  );
  assert.equal(s.url, "https://example.org/reset/[hidden]");
  assert.doesNotMatch(JSON.stringify(s), /topsecret|private|hiddenfragment/);
});
