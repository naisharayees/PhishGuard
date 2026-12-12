import { test } from "node:test";
import assert from "node:assert/strict";
import { marks } from "./marks.js";

const marked = (url, failed) =>
  marks(url, failed)
    .filter((p) => p.mark)
    .map((p) => p.text);

test("marks only what failed and keeps the address intact", () => {
  const url = "http://paypa1-login.example.org/verify";
  const failed = ["HTTPS", "Sensitive keywords", "Brand mismatch"];
  assert.deepEqual(marked(url, failed), [
    "http://",
    "paypa1",
    "login",
    "verify",
  ]);
  assert.equal(
    marks(url, failed)
      .map((p) => p.text)
      .join(""),
    url,
  );
  assert.deepEqual(marked(url, []), []);
});
